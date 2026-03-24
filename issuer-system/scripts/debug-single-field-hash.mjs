import { buildEddsa, buildBabyjub } from 'circomlibjs';

async function debug() {
  console.log('🔍 Debugging single-field hash computation...\n');

  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();
  const F = babyJub.F;

  // The message: just birth_year = 1990
  const msg_field = 1990n;
  console.log('📄 Message (Field):', msg_field);

  // Convert to RPRLE bytes for signing
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, F.e(msg_field));
  console.log('🔢 Message (RPRLE bytes):', Array.from(msgBuf).join(', '));

  // Signature values (from our generation)
  const sig_r_x = F.e(7595219111783324229512161818978210862189568313122436758715486584257369213881n);
  const sig_r_y = F.e(14186929322541831981038100548286856711317856755600118384364130030338889397980n);
  const sig_s = 1216580884188446592997824141023796336389624024159072221616469774505328417060n;

  const pub_x = F.e(4200177308182663119568179149077492036455446058825939863397757110586132156025n);
  const pub_y = F.e(5667325191554925225938358844548070788801538877741161284427016159351733838258n);

  console.log('\n📍 Signature Point R8:');
  console.log('  R8.x:', F.toString(sig_r_x));
  console.log('  R8.y:', F.toString(sig_r_y));
  console.log('\n🔑 Public Key:');
  console.log('  A.x:', F.toString(pub_x));
  console.log('  A.y:', F.toString(pub_y));

  // Test 1: Hash computation in circomlibjs
  console.log('\n--- circomlibjs hash computation ---');
  const hm_js = eddsa.poseidon([sig_r_x, sig_r_y, pub_x, pub_y, msgBuf]);
  console.log('Hash of [R8.x, R8.y, A.x, A.y, msgBuf]:', F.toString(hm_js));

  // Test 2: Try hash with msg_field as field instead of bytes
  console.log('\n--- Hash with msg_field as Field (simulating Noir behavior) ---');
  const hm_field = eddsa.poseidon([sig_r_x, sig_r_y, pub_x, pub_y, msg_field]);
  console.log('Hash of [R8.x, R8.y, A.x, A.y, msg_field]:', F.toString(hm_field));

  // Test 3: Verify with msgBuf
  console.log('\n--- Verification in circomlibjs ---');
  const ok = eddsa.verifyPoseidon(msgBuf, { R8: [sig_r_x, sig_r_y], S: sig_s }, [pub_x, pub_y]);
  console.log('✅ Signature valid:', ok);

  // Test 4: Check what the signature equation expects
  console.log('\n--- EdDSA signature equation: S * B8 = R8 + hm * A ---');
  const point_s = babyJub.mulPointEscalar(babyJub.Base8, sig_s);
  const point_hm_a = babyJub.mulPointEscalar([pub_x, pub_y], F.e(hm_js));
  const result = babyJub.addPoint(
    [F.e(sig_r_x), F.e(sig_r_y)],
    point_hm_a
  );
  
  console.log('S * B8:', point_s);
  console.log('hm * A:', point_hm_a);
  console.log('R8 + hm * A:', result);
  console.log('Points equal:', F.eq(F.e(point_s[0]), F.e(result[0])) && F.eq(F.e(point_s[1]), F.e(result[1])));

  // Test 5: Do the same with msg_field hash
  console.log('\n--- Same equation check with msg_field hash ---');
  const point_hm_a_field = babyJub.mulPointEscalar([pub_x, pub_y], F.e(hm_field));
  const result_field = babyJub.addPoint(
    [F.e(sig_r_x), F.e(sig_r_y)],
    point_hm_a_field
  );
  
  console.log('hm * A (with field hash):', point_hm_a_field);
  console.log('R8 + hm * A (with field hash):', result_field);
  console.log('Points equal:', F.eq(F.e(point_s[0]), F.e(result_field[0])) && F.eq(F.e(point_s[1]), F.e(result_field[1])));
}

debug().catch(console.error);
