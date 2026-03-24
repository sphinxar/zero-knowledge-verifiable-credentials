import { buildBabyjub } from 'circomlibjs';

async function test() {
  const babyJub = await buildBabyjub();
  const F = babyJub.F;

  // The RPRLE bytes from Prover.toml
  const msgBuf = new Uint8Array([157, 53, 106, 235, 184, 62, 36, 94, 250, 68, 126, 236, 95, 96, 44, 222, 208, 231, 254, 175, 252, 236, 134, 64, 167, 244, 89, 160, 5, 124, 179, 9]);

  // What field value does this represent?
  const field = F.fromRprLE(msgBuf);
  console.log('Field from RPRLE bytes:', F.toString(field));

  // Also compute what our Noir code would compute
  let msg_field_noir = 0n;
  for (let i = 0; i < 32; i++) {
    msg_field_noir = msg_field_noir + BigInt(msgBuf[i]) * (256n ** BigInt(i));
  }
  console.log('Field computed as sum (byte-by-byte):', msg_field_noir);
  console.log('Are they the same?', F.toString(field) === msg_field_noir.toString());
}

test().catch(console.error);
