// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/ZKVerifier.sol";

contract ZKVerifierTest is Test {
    ZKVerifier internal verifier;
    address internal alice = makeAddr("alice");

    function setUp() public {
        verifier = new ZKVerifier();
    }

    // -------------------------------------------------------------------------
    // Happy path
    // -------------------------------------------------------------------------

    function test_ValidProofEmitsEvent() public {
        bytes memory proof = new bytes(64); // dummy ≥32 bytes
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = keccak256("is_over_18 = true");

        vm.expectEmit(true, false, false, false);
        emit ZKVerifier.ProofVerified(alice, bytes32(0));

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

    function test_TooShortProofIsRejectedNotReverted() public {
        bytes memory proof = new bytes(16); // < 32 bytes → structural fail
        bytes32[] memory inputs = new bytes32[](1);
        inputs[0] = bytes32("short");

        vm.prank(alice);
        bool ok = verifier.verifyProof(proof, inputs);
        assertFalse(ok, "Short proof should fail structural check");
    }
}
