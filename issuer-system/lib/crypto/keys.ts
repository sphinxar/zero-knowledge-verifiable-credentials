import { buildBabyjub, buildEddsa } from 'circomlibjs';
import * as crypto from 'crypto';
import * as path from 'path';
import dotenv from 'dotenv';

export interface IssuerKeypair {
  privateKey: string;
  publicKey: {
    x: string;
    y: string;
  };
}

/**
 * Generate a new EdDSA keypair on BabyJubJub curve
 * This should be done ONCE and stored securely
 */
export async function generateIssuerKeypair(): Promise<IssuerKeypair> {
  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();
  
  // Generate random 32-byte private key (seed)
  const privateKeyBytes = crypto.randomBytes(32);
  
  // Derive public key using EdDSA (pruned/blake512 approach)
  // This ensures compatibility with eddsa.signPoseidon / verifyPoseidon
  const publicKeyPoint = eddsa.prv2pub(privateKeyBytes);
  
  return {
    privateKey: Buffer.from(privateKeyBytes).toString('hex'),
    publicKey: {
      // Convert finite field elements to strings
      x: babyJub.F.toString(publicKeyPoint[0]),
      y: babyJub.F.toString(publicKeyPoint[1])
    }
  };
}

/**
 * Load keypair from environment variables
 */
export async function loadIssuerKeypair(): Promise<IssuerKeypair> {
  // Resolve .env.local relative to project root (two levels up from lib/crypto/)
  const envPath = path.resolve(__dirname, '../../.env.local');
  dotenv.config({ path: envPath });

  const privateKey = process.env.ISSUER_PRIVATE_KEY;
  
  if (!privateKey) {
    throw new Error(`ISSUER_PRIVATE_KEY not found in environment. Run \`npx tsx scripts/generate-keys.ts\` and add the printed \`ISSUER_PRIVATE_KEY=...\` value to your .env.local (or set the environment variable).`);
  }
  
  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();
  const privateKeyBytes = Buffer.from(privateKey, 'hex');
  
  // Derive public key from private key seed using EdDSA's prv2pub (blake512 pruned seed)
  const publicKeyPoint = eddsa.prv2pub(privateKeyBytes);
  
  return {
    privateKey,
    publicKey: {
      x: babyJub.F.toString(publicKeyPoint[0]),
      y: babyJub.F.toString(publicKeyPoint[1])
    }
  };
}

/**
 * Utility: Generate and print a new keypair (run once)
 */
export async function generateAndPrintKeypair() {
  const keypair = await generateIssuerKeypair();
  
  console.log('=== NEW ISSUER KEYPAIR ===');
  console.log('Add these to your .env.local file:');
  console.log('');
  console.log(`ISSUER_PRIVATE_KEY=${keypair.privateKey}`);
  console.log(`ISSUER_PUBLIC_KEY_X=${keypair.publicKey.x}`);
  console.log(`ISSUER_PUBLIC_KEY_Y=${keypair.publicKey.y}`);
  console.log('');
  console.log('⚠️  KEEP PRIVATE KEY SECURE - NEVER COMMIT TO GIT');
}