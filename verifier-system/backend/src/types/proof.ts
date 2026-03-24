/** Typed shape of a ZK proof submission from the client. */
export interface ProofSubmission {
  /** Raw proof bytes encoded as a 0x-prefixed hex string (from Barretenberg). */
  proof: `0x${string}`;
  /** Array of public inputs encoded as 0x-prefixed 32-byte hex strings. */
  publicInputs: `0x${string}`[];
}

/** Response returned by the /api/verify endpoint. */
export interface VerifyResponse {
  valid: boolean;
  message: string;
  /** keccak256 of (proof || publicInputs) for traceability — never exposes raw data. */
  proofHash?: string;
}
