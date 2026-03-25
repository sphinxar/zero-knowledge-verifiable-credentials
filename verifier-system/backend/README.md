# Verifier System Backend

Provide a secure and authoritative verification layer for the ZK-identity ecosystem. This backend service validates zero-knowledge (Honk) proofs, preventing replay attacks and ensuring structural integrity before communicating with on-chain smart contracts. It acts as the robust middle-layer between client-side proof generation and the blockchain.

## Features

- **ZK Proof Validation**: Deep structural checking and validation of incoming Honk proofs and public inputs.
- **On-chain Simulation**: Utilizes Viem to simulate `verifyProof` executions locally without incurring gas fees, gracefully capturing reverts or smart contract layer rejections.
- **Replay Protection**: Proactively queries the `isProofUsed` function on the smart contract, preventing submission of already-used proofs.
- **Traceability Hash Generation**: Computes a fast SHA-256 hash of the proof data for secure logging and auditing, without exposing raw proofs.
- **Resilient Error Handling**: Returns precise status codes (400, 409, 422, 502, 503) based on granular error types like missing configurations, invalid JSON, or EVM transaction failures.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (specifically leveraging App Router for API endpoints)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Ethereum Interactions**: [Viem](https://viem.sh/) (handling RPC client, anvil chains, and ABI structures)
- **Tooling**: ESLint, Tailwind CSS

## Installation

1. Clone the repository and navigate to the backend directory:
   ```bash
   cd path/to/verifier-system/backend
   ```
2. Install dependencies using your preferred package manager (npm recommended):
   ```bash
   npm install
   ```
3. Prepare the necessary environment variables explicitly derived from your deployed verifier smart contract.

## Usage

### Local Development

Start the development server to listen for API requests:

```bash
npm run dev
```

The server will initialize on `http://localhost:3000` by default.

### Production Environment

To deploy the service in an optimized state:

```bash
npm run build
npm start
```

## Project Structure

- `src/app/api/verify/route.ts` - Main API endpoint orchestrating ZK proof consumption, validation, hashing, and response logic.
- `src/lib/chain.ts` - Encapsulates direct blockchain interactions, initializing the Viem client, simulating verification, and checking proof reuse.
- `src/lib/validateProof.ts` - Custom algorithms to validate proof submission and parameters shapes.
- `src/types/proof.ts` - Core TypeScript types and the `ZKVerifier` contract ABI.

## API or Smart Contract

### API Endpoint: `POST /api/verify`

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

*(Assumption: API payload matches schema defined in `validateProofSubmission`)*

## Configuration

To enable correct blockchain interaction, ensure you create a `.env.local` containing:

```env
# REQUIRED: The address of your deployed ZKVerifier contract
ZK_VERIFIER_ADDRESS=0xYourContractAddressHere

# OPTIONAL: The RPC URL for querying EVM chain (Default: http://127.0.0.1:8545 for anvil)
NEXT_PUBLIC_RPC_URL=your_rpc_url

# OPTIONAL: Define the target chain ID
NEXT_PUBLIC_CHAIN_ID=1337
```

## Contributing

Contributions to improve the verifier-system's security and efficiency are highly encouraged:
1. Fork the codebase.
2. Create an isolated feature or fix branch (`git checkout -b feature/NewValidationRule`).
3. Commit logically organized changes (`git commit -m "Add robust edge-case validation"`).
4. Push your branch (`git push origin feature/NewValidationRule`).
5. Open a well-documented Pull Request describing the modifications and impacts.

## License

This project operates under the MIT License - feel free to build over and extend responsibly. See the LICENSE placeholder for full details.
