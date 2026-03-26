import { createPublicClient, http } from "viem";
import { anvil } from "viem/chains";
import { ZK_VERIFIER_ABI } from "@/types/proof";

// ── Chain + RPC configuration ─────────────────────────────────────────────────
// Uses Anvil by default for local development.
// Override via NEXT_PUBLIC_RPC_URL and NEXT_PUBLIC_CHAIN_ID for testnets.
const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL ?? "http://127.0.0.1:8545";

// ZkSec-Agent: contract address is read from server-side env only — never
// exposed to the client bundle.
const contractAddress = process.env.ZK_VERIFIER_ADDRESS as `0x${string}` | undefined;

export const publicClient = createPublicClient({
  chain: anvil,
  transport: http(rpcUrl),
});

// ── On-chain helpers ──────────────────────────────────────────────────────────

/**
 * Calls `isProofUsed` on the ZKVerifier contract as a read (no gas).
 * Used by the backend to short-circuit before broadcasting a tx.
 */
export async function isProofAlreadyUsed(
  proof: `0x${string}`,
  publicInputs: `0x${string}`[]
): Promise<boolean> {
  if (!contractAddress) {
    throw new Error("ZK_VERIFIER_ADDRESS env variable is not set.");
  }

  return publicClient.readContract({
    address: contractAddress,
    abi: ZK_VERIFIER_ABI,
    functionName: "isProofUsed",
    args: [proof, publicInputs],
  });
}

/**
 * Simulates `verifyProof` on the ZKVerifier contract without spending gas.
 * Returns the boolean result the contract would return if called.
 *
 * Note: `simulateContract` will throw if the transaction would revert on-chain.
 */
export async function simulateVerifyProof(
  proof: `0x${string}`,
  publicInputs: `0x${string}`[]
): Promise<boolean> {

  // console.log("proof", proof);
  // console.log("publicInputs", publicInputs);

  // console.log("contractAddress", contractAddress);
  // console.log("rpcUrl", rpcUrl);

  if (!contractAddress) {
    throw new Error("ZK_VERIFIER_ADDRESS env variable is not set.");
  }

  const { result } = await publicClient.simulateContract({
    address: contractAddress,
    abi: ZK_VERIFIER_ABI,
    functionName: "verifyProof",
    args: [proof, publicInputs],
  });

  return result;
}
