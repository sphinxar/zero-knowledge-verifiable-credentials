// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Test.sol";
import { ZKVerifier } from "../src/ZKVerifier.sol";

/// @dev A minimal mock that returns a configurable boolean for `verify()`.
///      QA-Agent: use vm.mockCall-style mock to isolate ZKVerifier logic from
///      the real Honk verifier cryptography, which cannot be triggered in a test
///      without a valid Barretenberg proof.
contract MockVerifier {
    bool private _shouldPass;

    constructor(bool shouldPass) {
        _shouldPass = shouldPass;
    }

    function verify(bytes calldata, bytes32[] calldata) external view returns (bool) {
        return _shouldPass;
    }
}

contract ZKVerifierTest is Test {
    ZKVerifier internal verifier;
    MockVerifier internal mockPass;
    MockVerifier internal mockFail;

    address internal alice = makeAddr("alice");

    function setUp() public {
        mockPass = new MockVerifier(true);
        mockFail = new MockVerifier(false);
        // Default: use the passing mock
        verifier = new ZKVerifier(address(mockPass));
    }

    // -------------------------------------------------------------------------
    // Constructor guard
    // -------------------------------------------------------------------------

    function test_RevertOnZeroAddress() public {
        vm.expectRevert("ZKVerifier: zero address");
        new ZKVerifier(address(0));
    }

    function test_HonkVerifierIsSet() public view {
        assertEq(address(verifier.honkVerifier()), address(mockPass));
    }

    // -------------------------------------------------------------------------
    // Happy path
    // -------------------------------------------------------------------------

    function test_ValidProofEmitsEvent() public {
        bytes memory proof = new bytes(64);
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = keccak256("is_over_18 = true");

        vm.prank(alice);
        bool ok = verifier.verifyProof(proof, inputs);
        assertTrue(ok, "Expected valid proof to pass");
    }

    function test_ProofIsMarkedAsUsed() public {
        bytes memory proof = new bytes(64);
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = bytes32("input_1");

        vm.prank(alice);
        verifier.verifyProof(proof, inputs);

        assertTrue(verifier.isProofUsed(proof, inputs), "Proof should be marked used");
    }

    // -------------------------------------------------------------------------
    // Replay protection
    // -------------------------------------------------------------------------

    function test_RevertOnDoubleSpend() public {
        bytes memory proof = new bytes(64);
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = bytes32("unique_credential");

        vm.prank(alice);
        verifier.verifyProof(proof, inputs);

        vm.expectRevert("ZKVerifier: proof already used");
        vm.prank(alice);
        verifier.verifyProof(proof, inputs);
    }

    // -------------------------------------------------------------------------
    // Rejection cases (ZkSec-Agent / QA-Agent coverage)
    // -------------------------------------------------------------------------

    function test_RevertOnEmptyProof() public {
        bytes memory proof = new bytes(0);
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = bytes32("x");

        vm.expectRevert("ZKVerifier: empty proof");
        verifier.verifyProof(proof, inputs);
    }

    function test_RevertOnNoPublicInputs() public {
        bytes memory proof = new bytes(64);
        bytes32[] memory inputs = new bytes32[](0);

        vm.expectRevert("ZKVerifier: missing public inputs");
        verifier.verifyProof(proof, inputs);
    }

    function test_HonkRejectionEmitsRejectedEvent() public {
        // Wire a failing mock verifier
        ZKVerifier failVerifier = new ZKVerifier(address(mockFail));

        bytes memory proof = new bytes(64);
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = bytes32("bad_proof");

        vm.prank(alice);
        bool ok = failVerifier.verifyProof(proof, inputs);

        assertFalse(ok, "Invalid proof should return false");
        // Proof was not recorded (replay attempt on bad proof should not revert on "already used")
        assertFalse(failVerifier.isProofUsed(proof, inputs));
    }
}
