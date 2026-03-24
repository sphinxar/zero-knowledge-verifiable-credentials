import { EdDSASignature } from '../crypto/signing';

/**
 * Verifiable Credential structure
 * 
 * Contains all the data a user needs to generate a ZK proof:
 * - birth_year: the credential subject data
 * - msg_value: the field element representation used for signing (needed by Noir circuit)
 * - issued_at: timestamp of issuance
 * - credential_id: unique identifier
 * - issuer_pubkey: issuer's EdDSA public key on BabyJubJub
 * - signature: EdDSA-Poseidon signature
 */
export interface VerifiableCredential {
  // Credential subject data
  birth_year: number;

  // Field element of birth_year used in signing — the prover needs this for the circuit
  msg_value: string;

  // Metadata
  issued_at: number;          // Unix timestamp
  credential_id: string;      // Unique identifier

  // Cryptographic proof
  issuer_pubkey: {
    x: string;
    y: string;
  };
  signature: EdDSASignature;
}

/**
 * Input data from user registration
 */
export interface RegistrationData {
  full_name: string;
  birth_year: number;
  email: string;
}

/**
 * Data that will be signed
 * Keep this minimal — only what's needed for ZK proof
 */
export interface VCPayload {
  birth_year: number;
  issued_at: number;
}