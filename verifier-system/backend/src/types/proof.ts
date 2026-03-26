/** Typed shape of a ZK proof submission from the client. */
export interface ProofSubmission {
  /** Raw proof bytes encoded as a 0x-prefixed hex string (from Barretenberg). */
  proof: `0x${string}`;
  /** Array of public inputs encoded as 0x-prefixed 32-byte hex strings. */
  publicInputs: `0x${string}`[];
}

/** Response returned by the /api/verify endpoint. */
export interface VerifyResponse {
  valid: boolean;
  message: string;
  /** keccak256 of (proof || publicInputs) for traceability — never exposes raw proof data. */
  proofHash?: string;
  /** Chain transaction hash if the proof was submitted on-chain. */
  txHash?: string;
}

/** ABI fragment for ZKVerifier — only the functions the backend needs. */
export const ZK_VERIFIER_ABI = [
{
      "type": "constructor",
      "inputs": [
        {
          "name": "_honkVerifier",
          "type": "address",
          "internalType": "address"
        }
      ],
      "stateMutability": "nonpayable"
    },
    {
      "type": "function",
      "name": "honkVerifier",
      "inputs": [],
      "outputs": [
        {
          "name": "",
          "type": "address",
          "internalType": "contract IVerifier"
        }
      ],
      "stateMutability": "view"
    },
    {
      "type": "function",
      "name": "isProofUsed",
      "inputs": [
        {
          "name": "proof",
          "type": "bytes",
          "internalType": "bytes"
        },
        {
          "name": "publicInputs",
          "type": "bytes32[]",
          "internalType": "bytes32[]"
        }
      ],
      "outputs": [
        {
          "name": "",
          "type": "bool",
          "internalType": "bool"
        }
      ],
      "stateMutability": "view"
    },
    {
      "type": "function",
      "name": "verifiedProofs",
      "inputs": [
        {
          "name": "",
          "type": "bytes32",
          "internalType": "bytes32"
        }
      ],
      "outputs": [
        {
          "name": "",
          "type": "bool",
          "internalType": "bool"
        }
      ],
      "stateMutability": "view"
    },
    {
      "type": "function",
      "name": "verifyProof",
      "inputs": [
        {
          "name": "proof",
          "type": "bytes",
          "internalType": "bytes"
        },
        {
          "name": "publicInputs",
          "type": "bytes32[]",
          "internalType": "bytes32[]"
        }
      ],
      "outputs": [
        {
          "name": "valid",
          "type": "bool",
          "internalType": "bool"
        }
      ],
      "stateMutability": "nonpayable"
    },
    {
      "type": "event",
      "name": "ProofRejected",
      "inputs": [
        {
          "name": "submitter",
          "type": "address",
          "indexed": true,
          "internalType": "address"
        },
        {
          "name": "proofHash",
          "type": "bytes32",
          "indexed": true,
          "internalType": "bytes32"
        }
      ],
      "anonymous": false
    },
    {
      "type": "event",
      "name": "ProofVerified",
      "inputs": [
        {
          "name": "submitter",
          "type": "address",
          "indexed": true,
          "internalType": "address"
        },
        {
          "name": "proofHash",
          "type": "bytes32",
          "indexed": true,
          "internalType": "bytes32"
        }
      ],
      "anonymous": false
    }
] as const;
