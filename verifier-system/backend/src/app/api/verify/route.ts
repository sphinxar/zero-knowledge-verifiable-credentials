import { NextRequest, NextResponse } from "next/server";
import { validateProofSubmission } from "@/lib/validateProof";
import type { VerifyResponse } from "@/types/proof";

/**
 * POST /api/verify
 *
 * Accepts a ZK proof submission and validates it.
 *
 * Body:
 *   { proof: "0x...", publicInputs: ["0x...", ...] }
 *
 * Currently performs off-chain structural validation.
 * TODO: Integrate with the on-chain ZKVerifier contract via viem/ethers.
 */
export async function POST(req: NextRequest): Promise<NextResponse<VerifyResponse>> {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { valid: false, message: "Invalid JSON body." },
      { status: 400 }
    );
  }

  // ── 1. Validate input shape ────────────────────────────────────────────────
  let submission: ReturnType<typeof validateProofSubmission>;
  try {
    submission = validateProofSubmission(body);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Invalid proof submission.";
    return NextResponse.json({ valid: false, message }, { status: 422 });
  }

  // ── 2. Compute proof hash (traceability, never exposes raw proof data) ─────
  const encoder = new TextEncoder();
  const combined = encoder.encode(submission.proof + submission.publicInputs.join(""));
  const hashBuffer = await crypto.subtle.digest("SHA-256", combined);
  const proofHash =
    "0x" +
    Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  // ── 3. Off-chain structural check (placeholder for on-chain call) ──────────
  // TODO: Replace with:
  //   const valid = await zkVerifierContract.verifyProof(submission.proof, submission.publicInputs);
  const proofLength = (submission.proof.length - 2) / 2; // bytes
  const isStructurallyValid = proofLength >= 64 && submission.publicInputs.length > 0;

  if (!isStructurallyValid) {
    return NextResponse.json(
      { valid: false, message: "Proof failed structural validation.", proofHash },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      valid: true,
      message: "Proof accepted and structurally valid. Awaiting on-chain confirmation.",
      proofHash,
    },
    { status: 200 }
  );
}
