import { buildPoseidon, buildBabyjub, buildEddsa } from 'circomlibjs';

async function test() {
  const poseidon = await buildPoseidon();
  const babyJub = await buildBabyjub();
  const eddsa = await buildEddsa();
  const F = babyJub.F;

  // Test values from Prover.toml
  const pub_x = F.e("4200177308182663119568179149077492036455446058825939863397757110586132156025");
  const pub_y = F.e("5667325191554925225938358844548070788801538877741161284427016159351733838258");
  const sig_r_x = F.e("18106066212639908424584478763631161471808699175358490721200722663865535796166");
  const sig_r_y = F.e("4850980364299947574508670900200650071524257464952740706388553931609415665941");
  const sig_s = BigInt("2517748665844250723898964713895960107829208553582021945866035918663259108175");
  const msg_field = F.e("4387937230078435942128703038101930323633075336088694212155205561953729263005");

  // What does eddsa.verifyPoseidon expect for the message parameter?
  // Looking at the code: const hm = this.poseidon([sig.R8[0], sig.R8[1], A[0], A[1], msg]);
  // So if we pass msg as a field, what does poseidon([...]) compute?

  const hm_circuit = poseidon([sig_r_x, sig_r_y, pub_x, pub_y, msg_field]);
  console.log('H computed in circuit (R, A, msgField):', F.toString(hm_circuit));

  // Now what does the original signing actually compute?
  // We signed with msgBuf = RPRLE bytes of msg_field
  const msgBuf = new Uint8Array([157, 53, 106, 235, 184, 62, 36, 94, 250, 68, 126, 236, 95, 96, 44, 222, 208, 231, 254, 175, 252, 236, 134, 64, 167, 244, 89, 160, 5, 124, 179, 9]);
  
  // circomlibjs verifyPoseidon with msgBuf:
  const hm_circomlibjs = eddsa.poseidon([sig_r_x, sig_r_y, pub_x, pub_y, msgBuf]);
  console.log('H computed in circomlibjs (R, A, msgBuf):', F.toString(hm_circomlibjs));

  console.log('Are they equal?', F.eq(hm_circuit, hm_circomlibjs));

  // Try verification
  const ok_field = eddsa.verifyPoseidon(msgBuf, { R8: [sig_r_x, sig_r_y], S: sig_s }, [pub_x, pub_y]);
  console.log('Verification with msgBuf:', ok_field);
}

test().catch(console.error);
