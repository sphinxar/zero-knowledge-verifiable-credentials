/**
 * ZK Proof generation using Noir.js (WASM)
 *
 * This module handles:
 * 1. Loading the compiled Noir circuit artifact
 * 2. Initializing the Barretenberg WASM backend
 * 3. Generating ZK proofs from a Verifiable Credential + public inputs
 * 4. Verifying proofs client-side
 */

import { VerifiableCredential } from '../vc/schema';

export interface ProofInputs {
  min_age: number;
  current_year: number;
}

export interface ProofResult {
  proof: string;       // hex-encoded proof
  publicInputs: {
    min_age: number;
    current_year: number;
  };
  generatedAt: number; // Unix timestamp
  verified: boolean;   // self-verification result
}

/**
 * Progress callback for proof generation steps
 */
export type ProgressCallback = (step: number, message: string) => void;

/**
 * Generate a ZK proof from a VC and public inputs.
 *
 * Steps:
 * 1. Load circuit artifact from /circuit.json
 * 2. Initialize Noir.js + Barretenberg backend
 * 3. Map VC fields to circuit inputs
 * 4. Generate proof
 * 5. Self-verify the proof
 */
export async function generateProof(
  vc: VerifiableCredential,
  inputs: ProofInputs,
  onProgress?: ProgressCallback
): Promise<ProofResult> {
  onProgress?.(1, 'Loading circuit artifact…');

  // Dynamically import Noir.js modules (WASM — client-side only)
  const [{ Noir }, { Barretenberg, UltraHonkBackend }] = await Promise.all([
    import('@noir-lang/noir_js'),
    import('@aztec/bb.js'),
  ]);

  // Load compiled circuit
  const circuitResponse = await fetch('/circuit.json');
  if (!circuitResponse.ok) {
    throw new Error('Failed to load circuit artifact. Ensure circuit.json is in the public/ folder.');
  }
  const circuit = await circuitResponse.json();

  onProgress?.(2, 'Initializing prover backend…');

  // Initialize backend and Noir
  const api = await Barretenberg.new({ threads: navigator.hardwareConcurrency || 1 });
  
  const backend = new UltraHonkBackend(circuit.bytecode, api);

  const noir = new Noir(circuit);

  onProgress?.(3, 'Generating ZK proof…');

  // Map VC fields to Noir circuit inputs
  // Try decimal strings for all Field types (compatibility with @aztec/bb.js)
  const circuitInputs: Record<string, string> = {
    birth_year: String(vc.birth_year),
    issued_at: String(vc.issued_at),
    msg_value: vc.msg_value,
    pubkey_x: vc.issuer_pubkey.x,
    pubkey_y: vc.issuer_pubkey.y,
    sig_r_x: vc.signature.R.x,
    sig_r_y: vc.signature.R.y,
    sig_s: vc.signature.S,
    min_age: String(inputs.min_age),
    current_year: String(inputs.current_year),
  };

  // Generate witness + proof
  const { witness } = await noir.execute(circuitInputs);
  const proof = await backend.generateProof(witness, { verifierTarget: 'evm'});

  onProgress?.(4, 'Verifying proof…');

  // Self-verify
  let verified = false;
  try {
    verified = await backend.verifyProof(proof, { verifierTarget: 'evm'});
  } catch {
    verified = false;
  }

  onProgress?.(5, 'Done!');

  // Convert proof to hex string
  const proofHex = Array.from(proof.proof as Uint8Array)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    proof: proofHex,
    publicInputs: {
      min_age: inputs.min_age,
      current_year: inputs.current_year,
    },
    generatedAt: Math.floor(Date.now() / 1000),
    verified,
  };
}
