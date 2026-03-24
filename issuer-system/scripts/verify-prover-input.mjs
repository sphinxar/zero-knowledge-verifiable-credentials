import { buildPoseidon, buildEddsa, buildBabyjub } from 'circomlibjs';

(async function() {
  const birth_year = 1990n;
  const issued_at = 1770227272n;

  const pub_x = "4200177308182663119568179149077492036455446058825939863397757110586132156025";
  const pub_y = "5667325191554925225938358844548070788801538877741161284427016159351733838258";
  const sig_r_x = "18106066212639908424584478763631161471808699175358490721200722663865535796166";
  const sig_r_y = "4850980364299947574508670900200650071524257464952740706388553931609415665941";
  const sig_s = "2517748665844250723898964713895960107829208553582021945866035918663259108175";

  const poseidon = await buildPoseidon();
  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();

  const hash = poseidon([birth_year, issued_at]);
  console.log('poseidon hash:', poseidon.F.toString(hash));

  // Convert hash to RPRLE bytes
  const F = babyJub.F;
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, F.e(poseidon.F.toString(hash)));

  const pub = [F.e(pub_x), F.e(pub_y)];
  const R = [F.e(sig_r_x), F.e(sig_r_y)];
  const S = BigInt(sig_s);

  // Inspect babyJub and eddsa shapes
  console.log('babyJub keys:', Object.keys(babyJub));
  console.log('babyJub.curve keys:', babyJub.curve ? Object.keys(babyJub.curve) : 'no curve');
  console.log('eddsa keys:', Object.keys(eddsa));

  // Try common helpers
  const pub_on_curve = babyJub.isOnCurve ? babyJub.isOnCurve(pub) : undefined;
  const r_on_curve = babyJub.isOnCurve ? babyJub.isOnCurve(R) : undefined;

  console.log('pub on curve (babyJub.isOnCurve):', pub_on_curve);
  console.log('R on curve (babyJub.isOnCurve):', r_on_curve);

  // Try to reconstruct the Hashed scalar H used in eddsa verification.
  // We'll compute a few candidate orders to find what circomlibjs uses.
  const candidates = [];
  // Candidate: poseidon([R.x, R.y, A.x, A.y, msg])
  candidates.push(['R.x, R.y, A.x, A.y, m', poseidon([R[0], R[1], pub[0], pub[1], F.e(poseidon.F.toString(hash))])]);
  // Candidate: poseidon([R.x, R.y, A.x, A.y]) then mix with msg
  candidates.push(['R.x, R.y, A.x, A.y', poseidon([R[0], R[1], pub[0], pub[1]])]);
  // Candidate: poseidon([R.x, A.x, R.y, A.y, m])
  candidates.push(['R.x, A.x, R.y, A.y, m', poseidon([R[0], pub[0], R[1], pub[1], F.e(poseidon.F.toString(hash))])]);

  for (const [desc, val] of candidates) {
    console.log(desc, poseidon.F.toString(val));
  }

  // Check the equation S*B == R + H * A using babyjub operations
  console.log('eddsa.babyJub keys:', Object.keys(eddsa.babyJub));
  console.log('eddsa.babyJub Generator:', eddsa.babyJub.Generator);

  // Try to use eddsa helper operations to check the equation
  // eddsa.packPoint and eddsa.unpackPoint might exist, but easiest is to use eddsa.verifyPoseidon (already done)

  const ok = eddsa.verifyPoseidon(msgBuf, { R8: R, S: S }, pub);
  console.log('Signature valid (circomlibjs verifyPoseidon):', ok);

  console.log('\nFull eddsa.verifyPoseidon source:');
  console.log(eddsa.verifyPoseidon.toString());

  console.log('\nFull eddsa.signPoseidon source:');
  console.log(eddsa.signPoseidon.toString());
})();