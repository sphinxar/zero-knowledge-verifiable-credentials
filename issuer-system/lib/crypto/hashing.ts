import { buildPoseidon } from 'circomlibjs';

/**
 * Hash VC data using Poseidon (ZK-friendly hash)
 * 
 * Poseidon is critical because:
 * 1. It's efficient in ZK circuits (~150 constraints)
 * 2. Noir has native Poseidon support
 * 3. It operates on finite field elements
 */
export async function hashVCData(vcData: {
  birth_year: number;
  issued_at: number;
}): Promise<string> {
  const poseidon = await buildPoseidon();
  
  // Convert data to field elements
  const inputs = [
    BigInt(vcData.birth_year),
    BigInt(vcData.issued_at)
  ];
  
  // Hash with Poseidon
  const hash = poseidon(inputs);
  
  // Convert to hex string
  return poseidon.F.toString(hash);
}

/**
 * Generic Poseidon hash for array of numbers
 */
export async function poseidonHash(inputs: bigint[]): Promise<string> {
  const poseidon = await buildPoseidon();
  const hash = poseidon(inputs);
  return poseidon.F.toString(hash);
}