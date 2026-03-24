import { buildBabyjub } from 'circomlibjs';
async function run() {
  const bj = await buildBabyjub();
  const F = bj.F;
  const msgBuf = new Uint8Array(32);
  F.toRprLE(msgBuf, 0, F.e(1990n));
  console.log("msgBuf:", msgBuf);
  console.log("F.e(msgBuf):", F.toString(F.e(msgBuf), 16));
}
run();
