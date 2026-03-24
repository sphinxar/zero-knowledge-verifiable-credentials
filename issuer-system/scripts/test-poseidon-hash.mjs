import { buildPoseidon } from 'circomlibjs';

async function test() {
  const poseidon = await buildPoseidon();
  const F = poseidon.F;
  
  const birth_year = 1990n;
  const issued_at = 1770227272n;
  
  // Circomlibjs hash
  const hash = poseidon([birth_year, issued_at]);
  const hashField = F.toString(hash);
  console.log('circomlibjs hash_2([1990, 1770227272]):', hashField);
}

test().catch(console.error);
