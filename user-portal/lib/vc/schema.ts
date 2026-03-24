/**
 * Verifiable Credential schema — mirrors the issuer-system's VC structure.
 *
 * A VC issued by the issuer-system contains:
 * - birth_year: credential subject data
 * - msg_value: field element representation used for EdDSA signing
 * - issued_at: Unix timestamp
 * - credential_id: unique identifier
 * - issuer_pubkey: EdDSA public key on BabyJubJub { x, y }
 * - signature: EdDSA-Poseidon signature { R: { x, y }, S }
 */

export interface EdDSASignature {
  R: {
    x: string;
    y: string;
  };
  S: string;
}

export interface VerifiableCredential {
  birth_year: number;
  msg_value: string;
  issued_at: number;
  credential_id: string;
  issuer_pubkey: {
    x: string;
    y: string;
  };
  signature: EdDSASignature;
}

/**
 * Validates that a parsed JSON object conforms to the VerifiableCredential schema.
 * Throws an error with a descriptive message if validation fails.
 */
export function validateVC(obj: unknown): VerifiableCredential {
  if (!obj || typeof obj !== 'object') {
    throw new Error('Credential must be a JSON object');
  }

  const data = obj as Record<string, unknown>;

  // birth_year
  if (typeof data.birth_year !== 'number' || !Number.isInteger(data.birth_year)) {
    throw new Error('Missing or invalid "birth_year" (must be an integer)');
  }

  // msg_value
  if (typeof data.msg_value !== 'string' || data.msg_value.length === 0) {
    throw new Error('Missing or invalid "msg_value" (must be a non-empty string)');
  }

  // issued_at
  if (typeof data.issued_at !== 'number') {
    throw new Error('Missing or invalid "issued_at" (must be a number)');
  }

  // credential_id
  if (typeof data.credential_id !== 'string' || data.credential_id.length === 0) {
    throw new Error('Missing or invalid "credential_id" (must be a non-empty string)');
  }

  // issuer_pubkey
  if (
    !data.issuer_pubkey ||
    typeof data.issuer_pubkey !== 'object' ||
    typeof (data.issuer_pubkey as Record<string, unknown>).x !== 'string' ||
    typeof (data.issuer_pubkey as Record<string, unknown>).y !== 'string'
  ) {
    throw new Error('Missing or invalid "issuer_pubkey" (must have string x and y)');
  }

  // signature
  if (!data.signature || typeof data.signature !== 'object') {
    throw new Error('Missing or invalid "signature"');
  }
  const sig = data.signature as Record<string, unknown>;
  if (!sig.R || typeof sig.R !== 'object') {
    throw new Error('Missing or invalid "signature.R"');
  }
  const sigR = sig.R as Record<string, unknown>;
  if (typeof sigR.x !== 'string' || typeof sigR.y !== 'string') {
    throw new Error('Missing or invalid "signature.R.x" or "signature.R.y"');
  }
  if (typeof sig.S !== 'string') {
    throw new Error('Missing or invalid "signature.S"');
  }

  return data as unknown as VerifiableCredential;
}
