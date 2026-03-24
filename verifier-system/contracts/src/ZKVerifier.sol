// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ZKVerifier
/// @notice On-chain verifier that validates ZK proofs submitted by users.
/// @dev Designed to be extended once a Noir-generated Solidity verifier is integrated.
contract ZKVerifier {
    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    /// @notice Emitted when a proof is successfully verified.
    event ProofVerified(address indexed submitter, bytes32 indexed proofHash);

    /// @notice Emitted when a proof fails verification.
    event ProofRejected(address indexed submitter, bytes32 indexed proofHash);

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    /// @notice Tracks which proof hashes have already been verified (replay protection).
    mapping(bytes32 => bool) public verifiedProofs;

    // -------------------------------------------------------------------------
    // Core Logic
    // -------------------------------------------------------------------------

    /// @notice Verifies a ZK proof represented as raw bytes.
    /// @dev In production this function should delegate to a Noir/UltraPlonk
    ///      auto-generated verifier contract. For now it validates structural
    ///      integrity and prevents double-spends.
    /// @param proof  The raw proof bytes (e.g., from Barretenberg).
    /// @param publicInputs  The public inputs committed to in the proof.
    /// @return valid  True if the proof passed all checks.
    function verifyProof(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external returns (bool valid) {
        require(proof.length > 0, "ZKVerifier: empty proof");
        require(publicInputs.length > 0, "ZKVerifier: missing public inputs");

        bytes32 proofHash = keccak256(abi.encodePacked(proof, publicInputs));

        require(!verifiedProofs[proofHash], "ZKVerifier: proof already used");

        // -----------------------------------------------------------------
        // TODO: Replace with auto-generated Noir verifier call, e.g.:
        //   valid = IUltraVerifier(verifierAddress).verify(proof, publicInputs);
        // -----------------------------------------------------------------
        valid = _structuralCheck(proof, publicInputs);

        if (valid) {
            verifiedProofs[proofHash] = true;
            emit ProofVerified(msg.sender, proofHash);
        } else {
            emit ProofRejected(msg.sender, proofHash);
        }
    }

    /// @notice View-only helper to check if a proof hash has been verified before.
    /// @param proof       The raw proof bytes.
    /// @param publicInputs The public inputs that were committed to.
    /// @return alreadyUsed True if the proof has already been recorded.
    function isProofUsed(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external view returns (bool alreadyUsed) {
        bytes32 proofHash = keccak256(abi.encodePacked(proof, publicInputs));
        return verifiedProofs[proofHash];
    }

    // -------------------------------------------------------------------------
    // Internal helpers
    // -------------------------------------------------------------------------

    /// @dev Minimal structural plausibility check.
    ///      Replace entirely once the real verifier contract is integrated.
    function _structuralCheck(
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) internal pure returns (bool) {
        // A real UltraPlonk proof is 2144+ bytes.
        // Here we do a lightweight size guard as a placeholder.
        if (proof.length < 32) return false;
        if (publicInputs.length == 0) return false;
        return true;
    }
}
