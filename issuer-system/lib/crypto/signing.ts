import { buildEddsa, buildBabyjub, buildPoseidon } from 'circomlibjs';

export interface EdDSASignature {
  R: {
    x: string;
    y: string;
  };
  S: string;
}

/**
 * Sign the Poseidon hash of [birth_year, issued_at] with EdDSA-Poseidon.
 *
 * The signing process:
 * 1. Compute msg_value = Poseidon([birth_year, issued_at]) as a field element
 * 2. Sign msg_value directly with eddsa.signPoseidon
 *
 * This binds the signature to BOTH birth_year AND issued_at, preventing the
 * prover from reusing a valid signature on a different credential attribute.
 *
 * This matches what the Noir circuit expects:
 *   let msg_value = poseidon::bn254::hash_2([birth_year as Field, issued_at as Field]);
 *   eddsa_verify(pubkey_x, pubkey_y, sig_s, sig_r_x, sig_r_y, msg_value)
 *
 * @param birthYear   - The birth year as a number
 * @param issuedAt    - The issuance timestamp (Unix seconds)
 * @param privateKeyHex - Hex string of the issuer private key
 * @returns EdDSA signature {R, S} and the msg_value field element as decimal string
 */
export async function signBirthYear(
  birthYear: number,
  issuedAt: number,
  privateKeyHex: string
): Promise<{ signature: EdDSASignature; msg_value: string }> {
  const eddsa = await buildEddsa();
  const babyJub = await buildBabyjub();
  const poseidon = await buildPoseidon();
  const F = babyJub.F;

  // Convert private key from hex to bytes
  const privateKey = Buffer.from(privateKeyHex, 'hex');

  // Compute msg_value = Poseidon([birth_year, issued_at])
  // This is the same computation done inside the Noir circuit.
  const hash = poseidon([BigInt(birthYear), BigInt(issuedAt)]);
  const msgField = F.e(poseidon.F.toString(hash));
  const msg_value = F.toString(msgField);

  // Sign msg_value as a scalar field element
  const signature = eddsa.signPoseidon(privateKey, msgField);

  return {
    signature: {
      R: {
        x: F.toString(signature.R8[0]),
        y: F.toString(signature.R8[1]),
      },
      S: F.toString(F.e(signature.S)),
    },
    msg_value,
  };
}

/**
 * Verify an EdDSA-Poseidon signature (for testing)
 *
 * @param birthYear  - The original birth year
 * @param issuedAt   - The issuance timestamp (Unix seconds)
 * @param signature  - Signature to verify
 * @param publicKey  - Public key of signer
 * @returns true if signature is valid
 */
export async function verifySignature(
  birthYear: number,
  issuedAt: number,
  signature: EdDSASignature,
  publicKey: { x: string; y: string }
): Promise<boolean> {
  const eddsa = await buildEddsa();
  const babyJub = await buildBabyjub();
  const poseidon = await buildPoseidon();
  const F = babyJub.F;

  // Recompute the same msg_value that was signed
  const hash = poseidon([BigInt(birthYear), BigInt(issuedAt)]);
  const msgField = F.e(poseidon.F.toString(hash));

  const pubKeyPoint = [F.e(publicKey.x), F.e(publicKey.y)] as [Uint8Array, Uint8Array];
  const sigR = [F.e(signature.R.x), F.e(signature.R.y)] as [Uint8Array, Uint8Array];
  const sigS = BigInt(signature.S);

  return eddsa.verifyPoseidon(msgField, { R8: sigR, S: sigS }, pubKeyPoint);
}