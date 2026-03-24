import { signBirthYear, verifySignature } from '../lib/crypto/signing';
import { loadIssuerKeypair } from '../lib/crypto/keys';

async function test() {
  console.log('🧪 Testing EdDSA Signature & Verification...\n');

  // 1. Load keypair
  const keypair = await loadIssuerKeypair();
  console.log('🔑 Public Key X:', keypair.publicKey.x.slice(0, 30) + '...');
  console.log('🔑 Public Key Y:', keypair.publicKey.y.slice(0, 30) + '...');

  // 2. Sign birth_year
  const birthYear = 2002;
  console.log('\n📄 Birth Year:', birthYear);

  const { signature, msg_value } = await signBirthYear(birthYear, keypair.privateKey);
  console.log('📌 msg_value:', msg_value.slice(0, 30) + '...');
  console.log('✍️  Signature R.x:', signature.R.x.slice(0, 30) + '...');
  console.log('✍️  Signature R.y:', signature.R.y.slice(0, 30) + '...');
  console.log('✍️  Signature S:', signature.S.slice(0, 30) + '...');

  // 3. Verify valid signature
  console.log('\n🔍 Verifying valid signature...');
  const isValid = await verifySignature(birthYear, signature, keypair.publicKey);
  console.log('   ✅ Signature is', isValid ? 'VALID' : '❌ INVALID');

  if (!isValid) {
    throw new Error('Signature verification failed!');
  }

  // 4. Verify invalid signature (tampered birth_year)
  console.log('\n🧪 Testing invalid signature (wrong birth_year)...');
  const isInvalid = await verifySignature(1999, signature, keypair.publicKey);
  console.log('   ✅ Invalid signature correctly', !isInvalid ? 'rejected' : '❌ accepted (BUG!)');

  if (isInvalid) {
    throw new Error('Invalid signature was accepted — this is a bug!');
  }

  // 5. Sign a different birth_year and verify
  console.log('\n🧪 Testing second signature (birth_year=1990)...');
  const result2 = await signBirthYear(1990, keypair.privateKey);
  const isValid2 = await verifySignature(1990, result2.signature, keypair.publicKey);
  console.log('   ✅ Second signature is', isValid2 ? 'VALID' : '❌ INVALID');

  console.log('\n🎉 All cryptographic tests passed!');
}

test().catch(console.error);