import { NextRequest, NextResponse } from "next/server";
import { validateProofSubmission } from "@/lib/validateProof";
import { isProofAlreadyUsed, simulateVerifyProof } from "@/lib/chain";
import type { VerifyResponse } from "@/types/proof";

/**
 * POST /api/verify
 *
 * Accepts a ZK Honk proof and validates it against the on-chain ZKVerifier.
 *
 * Flow:
 *   1. Validate request body shape (validateProofSubmission)
 *   2. Short-circuit if proof has already been used (isProofAlreadyUsed)
 *   3. Simulate the on-chain verification (simulateVerifyProof)
 *   4. Return the result with a traceability hash
 *
 * Body:
 *   { proof: "0x...", publicInputs: ["0x...", ...] }
 */
export async function POST(
  req: NextRequest
): Promise<NextResponse<VerifyResponse>> {
  // ── 1. Parse body ────────────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { valid: false, message: "Invalid JSON body." },
      { status: 400 }
    );
  }

  // ── 2. Validate input shape ───────────────────────────────────────────────
  let submission: ReturnType<typeof validateProofSubmission>;
  try {
    submission = validateProofSubmission(body);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Invalid proof submission.";
    return NextResponse.json({ valid: false, message }, { status: 422 });
  }

  // ── 3. Compute traceability hash (no raw proof data in response) ──────────
  const encoder = new TextEncoder();
  const combined = encoder.encode(
    submission.proof + submission.publicInputs.join("")
  );
  const hashBuffer = await crypto.subtle.digest("SHA-256", combined);
  const proofHash =
    "0x" +
    Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  // ── 4. Replay-protection check (view call — free) ─────────────────────────
  try {
    const alreadyUsed = await isProofAlreadyUsed(
      submission.proof,
      submission.publicInputs
    );
    if (alreadyUsed) {
      return NextResponse.json(
        {
          valid: false,
          message: "This proof has already been used. Replay not allowed.",
          proofHash,
        },
        { status: 409 }
      );
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Chain connectivity error.";
    // If ZK_VERIFIER_ADDRESS is not set (dev without a node) fall through to
    // off-chain structural check below instead of hard-failing.
    if (message.includes("ZK_VERIFIER_ADDRESS env variable is not set")) {
      return NextResponse.json(
        {
          valid: false,
          message:
            "Verifier contract not configured. Set ZK_VERIFIER_ADDRESS in your .env.local.",
          proofHash,
        },
        { status: 503 }
      );
    }
    console.error("[/api/verify] Chain read error:", err);
    return NextResponse.json(
      { valid: false, message: "Failed to reach verifier contract.", proofHash },
      { status: 502 }
    );
  }

  // ── 5. Simulate on-chain verification (no gas spent) ─────────────────────
  let valid = false;
  try {
    valid = await simulateVerifyProof(
      submission.proof,
      submission.publicInputs
    );
  } catch (err: unknown) {
    // simulateContract throws if the tx would revert (e.g., proof already used
    // or the Honk verifier detected a malformed proof).
    const message =
      err instanceof Error ? err.message : "Simulation failed.";
    return NextResponse.json(
      { valid: false, message: `On-chain simulation rejected proof: ${message}`, proofHash },
      { status: 400 }
    );
  }

  if (!valid) {
    return NextResponse.json(
      {
        valid: false,
        message: "Proof was rejected by the on-chain Honk verifier.",
        proofHash,
      },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      valid: true,
      message: "Proof verified successfully by the on-chain ZKVerifier.",
      proofHash,
    },
    { status: 200 }
  );
}
