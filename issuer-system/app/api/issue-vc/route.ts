import { NextRequest, NextResponse } from 'next/server';
import { issueVC } from '@/lib/vc/issuer';
import { validateRegistrationData, ValidationError } from '@/lib/vc/validator';

/**
 * POST /api/issue-vc
 * 
 * Issues a verifiable credential to a user.
 * 
 * Request body:
 * {
 *   "full_name": "John Doe",
 *   "birth_year": 1990,
 *   "email": "john@example.com"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "vc": { ...VerifiableCredential }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    // Validate input data
    const registrationData = validateRegistrationData(body);

    // Issue VC (sign with EdDSA-Poseidon)
    const vc = await issueVC(registrationData);

    // Return VC — includes msg_value for proof generation
    return NextResponse.json({ success: true, vc }, { status: 200 });

  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          field: error.field,
        },
        { status: 400 }
      );
    }

    console.error('VC issuance error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}