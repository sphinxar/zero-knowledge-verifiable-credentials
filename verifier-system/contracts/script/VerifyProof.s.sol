// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Script.sol";
import {ZKVerifier} from "../src/ZKVerifier.sol";

/// @notice Reads the proof from circuit/target/proof and submits it to the
///         deployed ZKVerifier contract on Sepolia for on-chain verification.
/// @dev Run with:
///   forge script script/VerifyProof.s.sol --broadcast --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY
contract VerifyProofScript is Script {
    function setUp() public {}

    function run() public {
        // Load the raw proof bytes produced by Barretenberg / Nargo
        bytes memory proof = vm.readFileBinary("../../circuit/target/proof");

        // Public inputs: min_age = 18 (0x12), current_year = 2026 (0x7ea)
        bytes32[] memory publicInputs = new bytes32[](2);
        publicInputs[0] = bytes32(
            0x0000000000000000000000000000000000000000000000000000000000000012
        );
        publicInputs[1] = bytes32(
            0x00000000000000000000000000000000000000000000000000000000000007ea
        );

        // Resolve the deployed ZKVerifier address from env
        address zkVerifierAddr = vm.envAddress("ZK_VERIFIER_ADDRESS");

        console2.log("Using ZKVerifier at:", zkVerifierAddr);
        console2.log("Proof size (bytes):", proof.length);

        vm.startBroadcast();

        ZKVerifier zkVerifier = ZKVerifier(zkVerifierAddr);
        bool valid = zkVerifier.verifyProof(proof, publicInputs);

        vm.stopBroadcast();

        if (valid) {
            console2.log("Proof verified successfully!");
        } else {
            console2.log("Proof verification FAILED.");
        }
    }
}
