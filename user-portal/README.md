# User-Portal — ZK Credential & Proof Manager

A client-side Next.js application for importing verifiable credentials, generating zero-knowledge proofs using Noir WASM, and submitting proofs to verifier systems.

## Overview

The **User-Portal** enables users to:

- 📥 Import verifiable credentials (VCs) issued by the issuer-system
- 👀 View credential details and signatures
- 🔐 Generate ZK proofs client-side (browser-based, no server interaction)
- 📤 Export and submit proofs to verifier systems

**Privacy-preserving**: Prove you meet age requirements without revealing your exact birth year.

## Tech Stack

- **Next.js 16** with React 19 and TypeScript
- **TailwindCSS 4** for styling (glassmorphism dark mode design)
- **Noir.js** (`@noir-lang/noir_js`) for ZK circuit execution
- **Barretenberg** (`@aztec/bb.js`) for proof generation backend
- **WebAssembly** for client-side cryptography

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A compiled Noir circuit artifact (`public/circuit.json`)
- Verifiable credentials from the issuer-system

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev -- -p 3001
```

Open [http://localhost:3001](http://localhost:3001) to access the portal.

### Building for Production

```bash
npm run build
npm start
```

## Usage Flow

### 1. Import Credential

Navigate to the home page (`/`) and import a credential:

**Option A: Upload JSON File**

- Drag and drop a `.json` credential file
- Or click to browse and select a file

**Option B: Paste JSON**

- Click the "Paste JSON" tab
- Paste the credential JSON from your clipboard
- Click "Import Credential"

The credential is validated and stored in localStorage (encrypted in production).

### 2. View Credential

After importing, you'll be redirected to `/credential` where you can:

- View all credential fields (birth year, credential ID, issuer public key)
- Expand signature details (EdDSA-Poseidon R and S values)
- Copy the credential JSON to clipboard
- Delete the stored credential
- Generate a ZK proof

### 3. Generate Proof

Click "Generate ZK Proof" to navigate to `/prove`:

1. **Configure public inputs**:
   - Set `min_age` (default: 18)
   - `current_year` is auto-filled

2. **Preview**: See if the proof will succeed based on your birth year

3. **Generate**: Click "Generate ZK Proof"
   - Progress indicator shows: Loading → Initializing → Proving → Verifying → Done
   - Proof generation happens entirely in your browser using WASM

### 4. View & Submit Proof

After generation, you're redirected to `/proof`:

- **Proof data**: Expandable hex display
- **Public inputs**: min_age and current_year (not secret)
- **Verification status**: Self-verified badge
- **Actions**:
  - Download proof as JSON
  - Copy proof to clipboard
  - Submit to verifier (placeholder for future integration)

## Project Structure

```
user-portal/
├── app/
│   ├── globals.css              # Design system (glassmorphism, dark mode)
│   ├── layout.tsx               # Root layout with fonts
│   ├── page.tsx                 # Import Credential page
│   ├── credential/
│   │   └── page.tsx             # View Credential page
│   ├── prove/
│   │   └── page.tsx             # Generate Proof page
│   ├── proof/
│   │   └── page.tsx             # Proof Result page
│   └── api/
│       ├── health/route.ts      # Health check endpoint
│       └── submit-proof/route.ts # Verifier placeholder
├── lib/
│   ├── vc/schema.ts             # VC types + validation
│   ├── storage/storage.ts       # localStorage wrapper
│   └── proof/prover.ts          # Noir.js WASM proof generation
├── public/
│   └── circuit.json             # Compiled Noir circuit artifact
├── next.config.ts               # WASM support config
└── package.json
```

## Key Implementation Details

### WASM Support

Next.js is configured to support WebAssembly for Noir.js:

```typescript
// next.config.ts
{
  webpack: (config) => {
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    return config;
  },
  turbopack: {} // Next.js 16 compatibility
}
```

### Field Element Format

Noir.js expects Field elements in hexadecimal format with "0x" prefix. The prover converts decimal strings from the issuer-system to hex:

```typescript
const toHex = (decimalStr: string): string => {
  return "0x" + BigInt(decimalStr).toString(16);
};
```

### Credential Storage

Credentials are stored in browser `localStorage` for this prototype. A production version should use encrypted storage with a user-derived key.

### Proof Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant NoirJS
    participant Barretenberg

    User->>Browser: Click "Generate ZK Proof"
    Browser->>NoirJS: Load circuit.json
    NoirJS->>Browser: Circuit loaded
    Browser->>NoirJS: Execute with inputs
    NoirJS->>Barretenberg: Generate witness
    Barretenberg->>Barretenberg: Generate proof (WASM)
    Barretenberg->>Browser: Proof bytes
    Browser->>Barretenberg: Verify proof
    Barretenberg->>Browser: Verification result
    Browser->>User: Display proof + status
```

## Circuit Inputs

The Noir circuit (`circuit/src/main.nr`) expects these inputs:

**Private inputs**:

- `birth_year: u32`
- `msg_value: Field`
- `pubkey_x: Field`, `pubkey_y: Field`
- `sig_r_x: Field`, `sig_r_y: Field`, `sig_s: Field`

**Public inputs**:

- `min_age: u32`
- `current_year: u32`

The circuit verifies:

1. EdDSA-Poseidon signature on `msg_value`
2. Age constraint: `birth_year + min_age <= current_year`

## API Routes

### `GET /api/health`

Health check endpoint.

**Response**:

```json
{
  "status": "ok",
  "service": "user-portal",
  "timestamp": "2026-02-12T00:00:00.000Z"
}
```

### `POST /api/submit-proof`

Placeholder for future verifier system integration.

**Request body**:

```json
{
  "proof": "0x...",
  "publicInputs": { "min_age": 18, "current_year": 2026 },
  "generatedAt": 1707696000,
  "verified": true
}
```

**Response**:

```json
{
  "success": true,
  "message": "Proof received. Verifier system integration pending..."
}
```

## Troubleshooting

### "String contains an invalid character"

This error occurs if field elements aren't in hex format. Ensure `lib/proof/prover.ts` uses the `toHex()` helper for all Field-type inputs.

### WASM loading errors

Verify:

1. `next.config.ts` has `asyncWebAssembly: true`
2. `public/circuit.json` exists and is valid
3. Dependencies are installed: `npm install`

### Proof generation fails

Check:

1. The credential has a valid EdDSA signature
2. The circuit artifact matches the expected input structure
3. Browser console for detailed error messages

## Design System

The portal uses the same design tokens as the issuer-system:

- **Colors**: Dark mode (`#0f0f1a` background) with indigo/purple accents
- **Components**: Glassmorphism cards with backdrop blur
- **Typography**: Inter (sans-serif) + JetBrains Mono (monospace)
- **Animations**: Smooth fade-in-up, pulse glow, progress indicators

## Future Enhancements

- [ ] Encrypted credential storage with Web Crypto API
- [ ] Support for multiple credentials
- [ ] Proof history and management
- [ ] Real verifier system integration
- [ ] Export proof as QR code
- [ ] Batch proof generation

## License

Part of a thesis project on zero-knowledge verifiable credentials.

## Related Projects

- **issuer-system**: Issues EdDSA-signed verifiable credentials
- **circuit**: Noir circuit for age verification proofs
- **verifier-system**: (Future) Verifies submitted ZK proofs

---

Built with Next.js 16 • Noir.js • Barretenberg WASM
