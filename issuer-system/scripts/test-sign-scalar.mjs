import { buildBabyjub, buildEddsa } from 'circomlibjs';

async function run() {
  const bj = await buildBabyjub();
  const eddsa = await buildEddsa();
  const F = bj.F;
  
  const privateKey = Buffer.from("00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff", "hex");
  const pubKey = eddsa.prv2pub(privateKey);
  
  const msgField = F.e(1990n);
  console.log("msgField:", msgField);
  
  try {
      const sig = eddsa.signPoseidon(privateKey, msgField);
      console.log("Sign success!");
      const valid = eddsa.verifyPoseidon(msgField, sig, pubKey);
      console.log("Verify:", valid);
  } catch(e) {
      console.error(e);
  }
}
run();
