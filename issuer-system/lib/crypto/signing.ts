import { buildEddsa, buildBabyjub } from 'circomlibjs';

export interface EdDSASignature {
  R: {
    x: string;
    y: string;
  };
  S: string;
}

/**
 * Sign the birth_year field element with EdDSA-Poseidon.
 * 
 * The signing process:
 * 1. Convert birth_year to a finite field element
 * 2. Serialize it to 32-byte little-endian representation (RPRLE)
 * 3. Sign with eddsa.signPoseidon (which internally hashes the bytes with Poseidon)
 * 
 * This matches what the Noir circuit expects:
 *   eddsa_verify(pubkey_x, pubkey_y, sig_s, sig_r_x, sig_r_y, msg_value)
 * where msg_value is the field element that circomlibjs reconstructs from the RPRLE bytes.
 * 
 * @param birthYear - The birth year as a number
 * @param privateKeyHex - Hex string of private key
 * @returns EdDSA signature {R, S} and the msg_value field element as string
 */
export async function signBirthYear(
  birthYear: number,
  privateKeyHex: string
): Promise<{ signature: EdDSASignature; msg_value: string }> {
  const eddsa = await buildEddsa();
  const babyJub = await buildBabyjub();
  const F = babyJub.F;

  // Convert private key from hex to bytes
  const privateKey = Buffer.from(privateKeyHex, 'hex');

  // Convert birth_year to a finite field element, then to RPRLE bytes
  // This is the canonical representation that circomlibjs uses internally
  const birthYearField = F.e(BigInt(birthYear));
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, birthYearField);

  // signPoseidon internally: Poseidon-hashes msgBuf → gets msg_value, then signs msg_value
  // The msg_value that the circuit needs is F.e(msgBuf) — the field reconstructed from the bytes
  const msgValueField = F.e(msgBuf);
  const msg_value = F.toString(msgValueField);

  // Sign the message
  const signature = eddsa.signPoseidon(privateKey, msgBuf);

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
 * @param birthYear - The original birth year
 * @param signature - Signature to verify
 * @param publicKey - Public key of signer
 * @returns true if signature is valid
 */
export async function verifySignature(
  birthYear: number,
  signature: EdDSASignature,
  publicKey: { x: string; y: string }
): Promise<boolean> {
  const eddsa = await buildEddsa();
  const babyJub = await buildBabyjub();
  const F = babyJub.F;

  // Reconstruct the same RPRLE bytes used during signing
  const birthYearField = F.e(BigInt(birthYear));
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, birthYearField);

  const pubKeyPoint = [F.e(publicKey.x), F.e(publicKey.y)] as [Uint8Array, Uint8Array];
  const sigR = [F.e(signature.R.x), F.e(signature.R.y)] as [Uint8Array, Uint8Array];
  const sigS = BigInt(signature.S);

  return eddsa.verifyPoseidon(msgBuf, { R8: sigR, S: sigS }, pubKeyPoint);
}