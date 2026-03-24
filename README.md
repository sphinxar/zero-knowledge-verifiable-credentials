# ZK-Compatible Verifiable Credentials Platform

A complete, end-to-end implementation of a privacy-preserving Verifiable Credential (VC) system using **Zero-Knowledge Proofs (ZKPs)**.

This system allows an authority to issue verifiable credentials containing sensitive user information (such as birth year), and enables users to prove statements about that data (e.g., "I am over 18") **without ever revealing the underlying data itself**.

This project is built using **Noir & Aztec** for the zero-knowledge circuits, and **Next.js** for both the issuer and user applications. It utilizes **EdDSA signatures over the BabyJubJub curve** to guarantee high efficiency for ZK circuit evaluation.

---

## 🎯 Key Features

- **ZK-Proof Compatible Signatures**: Utilizes EdDSA (BabyJubJub) and Poseidon Hash, reducing signature verification constraints in circuits to ~150 constraints.
- **Selective Disclosure**: Prove you meet specific criteria (like minimum age) without exposing your exact birth year or other privacy-sensitive data.
- **Client-Side Proving**: High-performance, fully browser-based ZK proof generation using Noir WASM and Barretenberg.
- **End-to-End Flow**: Includes everything from credential issuance to client-side storage and proof generation.

---

## 🏗️ Architecture

The platform is split into three main components:

### 1. 🏢 `issuer-system/`

A Next.js application responsible for generating and signing Verifiable Credentials.

- Receives user registration data.
- Hashes data using Poseidon.
- Signs the hash using the Issuer's private EdDSA key.
- Issues a downloadable JSON Verifiable Credential to the user.

### 2. 💻 `user-portal/`

A Next.js frontend where users manage their VCs and generate Zero-Knowledge Proofs.

- **Import**: Load issued JSON VCs into local secure storage.
- **Prove**: Computes the ZK proof directly in the browser using Noir.js (`@noir-lang/noir_js`) and Barretenberg WebAssembly.
- **Export**: Generates a zero-knowledge proof proving criteria (e.g., age) to a verifier without disclosing the VC content.

### 3. ⚙️ `circuit/`

The core Zero-Knowledge circuit written in **Noir**.

- Verifies the EdDSA-Poseidon signature on the credential data.
- Performs age threshold math (checking that `current_year - birth_year >= min_age`).
- Guarantees data privacy.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (React 19, TypeScript)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Zero-Knowledge Architecture**:
  - [Noir](https://noir-lang.org/) (ZK Programming Language)
  - [Noir.js & Barretenberg WASM](https://github.com/AztecProtocol/aztec-packages) (Client-side prover)
- **Cryptography**: `circomlibjs` (EdDSA & Poseidon Hash)

---

## 🚀 Quick Start

To run the whole ecosystem locally, follow these steps:

### 1. Clone & Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd prot_a2
```

### 2. Start the Issuer System

```bash
cd issuer-system

# Install dependencies
npm install

# Generate EdDSA keys and set up environment
npm run generate-keys
cp .env.local.example .env.local
# (Copy the generated keys into .env.local)

# Run the issuer server
npm run dev
# The issuer will start on http://localhost:3000
```

### 3. Start the User Portal

In a new terminal:

```bash
cd user-portal

# Install dependencies
npm install

# Run the user portal
npm run dev -- -p 3001
# The portal will start on http://localhost:3001
```

### 4. Compile the Noir Circuit (Optional)

The circuit is already pre-compiled as an artifact in `user-portal/public/circuit.json`, but if you wish to modify and recompile the circuit:

```bash
cd circuit
nargo compile
# Then copy the artifact from target/ to user-portal/public/
```

---

## 🔐 Cryptography Deep Dive

Traditional digital signatures like ECDSA or RSA are incredibly expensive to verify inside zero-knowledge circuits, regularly taking upward of 25,000+ constraints.

To solve this, this system implements **EdDSA over the BabyJubJub curve** paired with the **Poseidon Hash function**. This exact cryptography is heavily optimized for SNARKs/STARKs and is used across leading privacy networks like Aztec and Tornado Cash.

By restricting cryptographic operations to SNARK-friendly curves, the verification complexity drops from constraints in the tens of thousands to roughly **150 constraints**, making mobile and browser-based client-side proving exceptionally fast and viable.

---

## 📚 Further Documentation

For component-specific configurations, please refer to their respective READMEs:

- [Issuer System README](./issuer-system/README.md)
- [User Portal README](./user-portal/README.md)

---

## 📝 License

This project is part of a thesis on Zero-Knowledge Verifiable Credentials. MIT License.
