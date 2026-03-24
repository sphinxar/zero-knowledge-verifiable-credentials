import { buildBabyjub, buildEddsa } from 'circomlibjs';

async function run() {
  const bj = await buildBabyjub();
  const eddsa = await buildEddsa();
  const F = bj.F;
  
  const privateKey = Buffer.from("00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff", "hex");
  const pubKey = eddsa.prv2pub(privateKey);
  
  const msgField = F.e(1990n);
  
  const sig = eddsa.signPoseidon(privateKey, msgField);
  
  console.log("pubkey_x =", F.toString(pubKey[0]));
  console.log("pubkey_y =", F.toString(pubKey[1]));
  console.log("sig_r_x =", F.toString(sig.R8[0]));
  console.log("sig_r_y =", F.toString(sig.R8[1]));
  console.log("sig_s =", F.toString(F.e(sig.S)));
}
run();
