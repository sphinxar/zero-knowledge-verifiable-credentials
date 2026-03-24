import { generateAndPrintKeypair } from '../lib/crypto/keys';

// Run this once to generate your issuer keypair
generateAndPrintKeypair().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});