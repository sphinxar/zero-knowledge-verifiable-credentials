// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { IVerifier } from "./Verifier.sol";

/// @title ZKVerifier
/// @notice On-chain gateway that validates ZK Honk proofs via the Noir-generated
///         `HonkVerifier` and enforces replay protection.
/// @dev Arch-Agent: all cryptographic logic is delegated to `IVerifier`, keeping
///      this contract focused on access control and state management only.
contract ZKVerifier {
    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    /// @notice Emitted when a proof is successfully verified and recorded.
    event ProofVerified(address indexed submitter, bytes32 indexed proofHash);

    /// @notice Emitted when the underlying Honk verifier rejects the proof.
    event ProofRejected(address indexed submitter, bytes32 indexed proofHash);

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    /// @notice The deployed Noir-generated Honk verifier contract.
    IVerifier public immutable honkVerifier;

    /// @notice Tracks recorded proof hashes to prevent double-spend / replay attacks.
    /// @dev ZkSec-Agent: nullifier pattern — once a proof is used it can never be replayed.
    mapping(bytes32 => bool) public verifiedProofs;

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    /// @param _honkVerifier Address of the deployed `HonkVerifier` contract.
    constructor(address _honkVerifier) {
        require(_honkVerifier != address(0), "ZKVerifier: zero address");
        honkVerifier = IVerifier(_honkVerifier);
    }

    // -------------------------------------------------------------------------
    // Core Logic
    // -------------------------------------------------------------------------

    /// @notice Verifies a ZK Honk proof and records it to prevent replays.
    /// @param proof       Raw proof bytes produced by Barretenberg.
    /// @param publicInputs The circuit's public inputs (min_age, current_year, etc.).
    /// @return valid      True if the Honk verifier accepted the proof.
    function verifyProof(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external returns (bool valid) {
        require(proof.length > 0, "ZKVerifier: empty proof");
        require(publicInputs.length > 0, "ZKVerifier: missing public inputs");

        bytes32 proofHash = keccak256(abi.encodePacked(proof, publicInputs));
        require(!verifiedProofs[proofHash], "ZKVerifier: proof already used");

        // Delegate to the Honk verifier — this is where all cryptography lives.
        valid = honkVerifier.verify(proof, publicInputs);

        if (valid) {
            verifiedProofs[proofHash] = true;
            emit ProofVerified(msg.sender, proofHash);
        } else {
            emit ProofRejected(msg.sender, proofHash);
        }
    }

    /// @notice View-only helper — returns true if a proof has already been used.
    /// @dev  Used by the Next.js backend to pre-check before submitting a transaction.
    function isProofUsed(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external view returns (bool) {
        bytes32 proofHash = keccak256(abi.encodePacked(proof, publicInputs));
        return verifiedProofs[proofHash];
    }
}
