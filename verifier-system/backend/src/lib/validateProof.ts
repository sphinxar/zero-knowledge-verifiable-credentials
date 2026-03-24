import { type ProofSubmission } from "@/types/proof";

const HEX_REGEX = /^0x[0-9a-fA-F]+$/;
const BYTES32_REGEX = /^0x[0-9a-fA-F]{64}$/;

/** Validates the shape and basic integrity of a proof submission. */
export function validateProofSubmission(body: unknown): ProofSubmission {
  if (typeof body !== "object" || body === null) {
    throw new Error("Request body must be a JSON object.");
  }

  const { proof, publicInputs } = body as Record<string, unknown>;

  if (typeof proof !== "string" || !HEX_REGEX.test(proof)) {
    throw new Error(
      "proof must be a 0x-prefixed hex string (raw Barretenberg bytes)."
    );
  }

  // A real Barretenberg UltraPlonk proof is at least 2144 bytes → 4288+ hex chars + "0x"
  // We enforce a minimal 64-byte (128 hex chars) guard here.
  if (proof.length < 130) {
    throw new Error("proof is too short to be a valid ZK proof.");
  }

  if (!Array.isArray(publicInputs) || publicInputs.length === 0) {
    throw new Error("publicInputs must be a non-empty array.");
  }

  for (const [i, input] of publicInputs.entries()) {
    if (typeof input !== "string" || !BYTES32_REGEX.test(input)) {
      throw new Error(
        `publicInputs[${i}] must be a 0x-prefixed 32-byte hex string.`
      );
    }
  }

  return {
    proof: proof as `0x${string}`,
    publicInputs: publicInputs as `0x${string}`[],
  };
}
