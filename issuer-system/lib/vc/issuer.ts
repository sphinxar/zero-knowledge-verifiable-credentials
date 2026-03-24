import { v4 as uuidv4 } from 'uuid';
import { VerifiableCredential, RegistrationData } from './schema';
import { signBirthYear } from '../crypto/signing';
import { loadIssuerKeypair } from '../crypto/keys';

/**
 * Core VC issuance function
 * 
 * This function:
 * 1. Loads the issuer's EdDSA keypair
 * 2. Signs the birth_year with EdDSA-Poseidon (BabyJubJub)
 * 3. Returns a complete VC with all data needed for ZK proof generation
 * 
 * The signing is done on birth_year directly (as a field element).
 * This matches the Noir circuit's eddsa_verify call.
 */
export async function issueVC(
  registrationData: RegistrationData
): Promise<VerifiableCredential> {

  // Load issuer's keypair
  const issuerKeypair = await loadIssuerKeypair();

  // issued_at is fixed before signing so it can be bound into the signature
  const issued_at = Math.floor(Date.now() / 1000); // Unix timestamp

  // Sign Poseidon([birth_year, issued_at]) with EdDSA-Poseidon.
  // This prevents the prover from reusing a valid signature on a different value
  // because the signature now covers BOTH attributes.
  const { signature, msg_value } = await signBirthYear(
    registrationData.birth_year,
    issued_at,
    issuerKeypair.privateKey
  );

  // Construct complete VC
  const vc: VerifiableCredential = {
    birth_year: registrationData.birth_year,
    msg_value,
    issued_at,
    credential_id: uuidv4(),
    issuer_pubkey: issuerKeypair.publicKey,
    signature,
  };

  return vc;
}

/**
 * Format VC for download
 */
export function formatVCForDownload(vc: VerifiableCredential): string {
  return JSON.stringify(vc, null, 2);
}