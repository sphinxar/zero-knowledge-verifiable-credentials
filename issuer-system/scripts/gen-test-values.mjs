import { buildBabyjub, buildEddsa, buildPoseidon } from 'circomlibjs';

async function run() {
  const bj = await buildBabyjub();
  const eddsa = await buildEddsa();
  const poseidon = await buildPoseidon();
  const F = bj.F;

  const privateKey = Buffer.from("00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff", "hex");
  const pubKey = eddsa.prv2pub(privateKey);

  const birth_year = 1990n;
  const issued_at = 1774323306n;

  // msg_value = Poseidon([birth_year, issued_at]) — same as Noir circuit
  const hash = poseidon([birth_year, issued_at]);
  const msgField = F.e(poseidon.F.toString(hash));
  const msg_value = F.toString(msgField);

  // Sign msg_value as field scalar
  const sig = eddsa.signPoseidon(privateKey, msgField);

  const valid = eddsa.verifyPoseidon(msgField, sig, pubKey);
  console.log("Signature valid:", valid);
  console.log("msg_value:", msg_value);
  console.log("pubkey_x:", F.toString(pubKey[0]));
  console.log("pubkey_y:", F.toString(pubKey[1]));
  console.log("sig_r_x:", F.toString(sig.R8[0]));
  console.log("sig_r_y:", F.toString(sig.R8[1]));
  console.log("sig_s:", F.toString(F.e(sig.S)));
}
run().catch(console.error);
