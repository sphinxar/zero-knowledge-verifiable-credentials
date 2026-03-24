import { buildEddsa, buildBabyjub } from 'circomlibjs';

async function debug() {
  console.log('🔍 Understanding circomlibjs Poseidon behavior with Uint8Array...\n');

  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();
  const F = babyJub.F;

  const msg_field = 1990n;
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, F.e(msg_field));

  console.log('Message field:', msg_field);
  console.log('Message as RPRLE bytes:', Array.from(msgBuf));

  // Let's see what happens when we hash the RPRLE bytes using Poseidon
  // First: hash just the field
  const h1 = eddsa.poseidon([msg_field]);
  console.log('\nHash of [msg_field]:', F.toString(h1));

  // Second: hash the RPRLE bytes (by itself)
  const h2 = eddsa.poseidon([msgBuf]);
  console.log('Hash of [msgBuf]:', F.toString(h2));

  // Third: hash as a combined array with other fields
  const test_r_x = F.e(1n);
  const test_r_y = F.e(2n);
  const test_a_x = F.e(3n);
  const test_a_y = F.e(4n);

  const h3 = eddsa.poseidon([test_r_x, test_r_y, test_a_x, test_a_y, msg_field]);
  console.log('\nHash of [1, 2, 3, 4, msg_field]:', F.toString(h3));

  const h4 = eddsa.poseidon([test_r_x, test_r_y, test_a_x, test_a_y, msgBuf]);
  console.log('Hash of [1, 2, 3, 4, msgBuf]:', F.toString(h4));

  // Try to understand: maybe msgBuf is being converted to a field somewhere?
  console.log('\n--- Buffer conversion tests ---');
  console.log('F.toObject(msgBuf):', F.toObject(msgBuf));
  try {
    const asField = F.e(msgBuf);
    console.log('F.e(msgBuf):', F.toString(asField));
  } catch (e) {
    console.log('F.e(msgBuf) error:', e.message);
  }

  // Test: what if msgBuf itself becomes a hash input in a different way?
  // Let me check if poseidon treats it as an array of bytes needing padding
  const byte_inputs = Array.from(msgBuf).filter((b, i) => i < 8).map(b => F.e(BigInt(b)));
  console.log('\nFirst 8 bytes as fields:', byte_inputs.map(b => F.toString(b)));
  const h5 = eddsa.poseidon(byte_inputs);
  console.log('Hash of first 8 bytes:', F.toString(h5));
}

debug().catch(console.error);
