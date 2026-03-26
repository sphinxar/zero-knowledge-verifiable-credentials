# Verifier System Backend

A Next.js-based middle-layer backend providing a secure and authoritative verification for the ZK-identity ecosystem. 

## 🎯 What This System Does

This backend service validates zero-knowledge (Honk) proofs, preventing replay attacks and ensuring structural integrity before communicating with on-chain smart contracts. It acts as the robust middle-layer between client-side proof generation and the blockchain.

1. **Validates ZK Proofs**: Conducts deep structural checking and validation of incoming Honk proofs and public inputs.
2. **Simulates On-chain Execution**: Utilizes Viem to simulate `verifyProof` executions locally without incurring gas fees, gracefully capturing reverts.
3. **Prevents Replay Attacks**: Proactively queries the `isProofUsed` function on the smart contract, preventing submission of already-used proofs.
4. **Calculates Traceability Hashes**: Computes a fast SHA-256 hash of the proof data for secure logging and auditing.
5. **Handles Errors Gracefully**: Returns precise status codes based on granular error types.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router API endpoints)
- **Language**: TypeScript
- **Ethereum Interactions**: [Viem](https://viem.sh/) (handling RPC client, anvil chains, and ABI structures)
- **Tooling**: ESLint, Tailwind CSS

## 📋 Prerequisites

- Node.js 18+ (`node --version`)
- npm or yarn
- A deployed `ZKVerifier` smart contract (see the `contracts` directory).

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` containing the required blockchain information.

```bash
cp .env.local.example .env.local
```

Example content:

```env
# REQUIRED: The address of your deployed ZKVerifier contract
ZK_VERIFIER_ADDRESS=0xYourContractAddressHere

# OPTIONAL: The RPC URL for querying EVM chain (Default: http://127.0.0.1:8545 for anvil)
NEXT_PUBLIC_RPC_URL=your_rpc_url

# OPTIONAL: Define the target chain ID (e.g., 1337 for localhost, 11155111 for Sepolia)
NEXT_PUBLIC_CHAIN_ID=1337
```

### 3. Run Development Server

```bash
npm run dev
```

The server will initialize on http://localhost:3000 by default.

### 4. Build for Production

To deploy the service in an optimized state:

```bash
npm run build
npm start
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── app/
│   │   └── api/
│   │       └── verify/
│   │           └── route.ts  # Main API endpoint orchestrating ZK proof consumption
│   ├── lib/
│   │   ├── chain.ts          # Encapsulates direct blockchain interactions using Viem
│   │   └── validateProof.ts  # Algorithms to validate proof submission shapes
│   └── types/
│       └── proof.ts          # Core TypeScript types and the ZKVerifier contract ABI
└── README.md
```

## 🌐 API Endpoints

### POST `/api/verify`

Main endpoint to submit Honk proofs for validation.

**Request Payload:**

```json
{
  "proof": "0xYourGeneratedProofString...",
  "publicInputs": [
    "0xPublicInputOne...",
    "0xPublicInputTwo..."
  ]
}
```

**Responses:**

- `200 OK`: `{ "valid": true, "message": "...", "proofHash": "0x..." }` — Verified successfully.
- `400 Bad Request`: On-chain simulation rejected proof or malformed request payload.
- `409 Conflict`: The proof has already been processed and used.
- `422 Unprocessable Entity`: Proof structure is fundamentally invalid.
- `502 / 503`: Network configuration failure or unconfigured smart contract bounds.

## 🤝 Contributing

Contributions to improve the verifier-system's security and efficiency are highly encouraged:
1. Fork the codebase.
2. Create an isolated feature or fix branch (`git checkout -b feature/NewValidationRule`).
3. Commit logically organized changes (`git commit -m "Add robust edge-case validation"`).
4. Push your branch (`git push origin feature/NewValidationRule`).
5. Open a Pull Request describing the modifications and impacts.

## 📝 License

This project operates under the MIT License - feel free to build over and extend responsibly.

---

**Built with:** Next.js 16 • TypeScript • Viem
