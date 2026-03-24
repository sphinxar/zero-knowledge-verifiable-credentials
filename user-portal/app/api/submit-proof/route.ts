import { NextResponse } from 'next/server';

/**
 * POST /api/submit-proof
 *
 * Placeholder endpoint for submitting proofs to a verifier system.
 * This will be replaced with actual verifier integration when the
 * verifier system is developed.
 *
 * Request body: { proof, publicInputs, generatedAt, verified }
 * Response: { success, message }
 */
export async function POST() {
  // TODO: Forward proof to the verifier system when it's built
  return NextResponse.json(
    {
      success: true,
      message: 'Proof received. Verifier system integration pending — this is a placeholder response.',
    },
    { status: 200 }
  );
}
