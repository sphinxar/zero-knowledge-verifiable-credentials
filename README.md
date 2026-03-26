# ZK-Compatible Verifiable Credentials Platform

A complete, end-to-end implementation of a privacy-preserving Verifiable Credential (VC) system using **Zero-Knowledge Proofs (ZKPs)**.

This system allows an authority to issue verifiable credentials containing sensitive user information (such as birth year), and enables users to prove statements about that data (e.g., "I am over 18") **without ever revealing the underlying data itself**.

## 🎯 Overview

This project provides a robust ecosystem for privacy-preserving identity management:
1. **Issuer System**: Issues verifiable credentials signed with EdDSA on the BabyJubJub curve.
2. **User Portal**: Client-side application for managing credentials and generating zero-knowledge proofs entirely in the browser.
3. **Verifier System**: Backend and Smart Contracts to cryptographically verify the zero-knowledge proofs.
4. **Circuits**: Noir-based logic to validate signatures and conditions (e.g., age thresholds) locally.

## 🔐 Why Zero-Knowledge and BabyJubJub?

Traditional digital signatures like ECDSA or RSA are incredibly expensive to verify inside zero-knowledge circuits, regularly taking upward of 25,000+ constraints.

To solve this, this system implements **EdDSA over the BabyJubJub curve** paired with the **Poseidon Hash function**. This exact cryptography is heavily optimized for SNARKs/STARKs and is used across leading privacy networks like Aztec and Tornado Cash.

By restricting cryptographic operations to SNARK-friendly curves, the verification complexity drops from constraints in the tens of thousands to roughly **150 constraints**, making mobile and browser-based client-side proving exceptionally fast and viable.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (React 19, TypeScript)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Zero-Knowledge Architecture**:
  - [Noir](https://noir-lang.org/) (ZK Programming Language)
  - [Noir.js & Barretenberg WASM](https://github.com/AztecProtocol/aztec-packages) (Client-side prover)
- **Smart Contracts**: Solidity, Foundry
- **Cryptography**: `circomlibjs` (EdDSA & Poseidon Hash)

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

### 4. Start the Verifier Backend

In a new terminal:

```bash
cd verifier-system/backend

# Install dependencies
npm install

# Run the verifier backend
npm run dev
# The verifier backend will start on http://localhost:3000 (adjust port if needed)
```

## 📁 Project Structure

```
prot_a2/
├── issuer-system/            # Issues EdDSA-signed verifiable credentials
├── user-portal/              # Browser-based wallet & ZK proof generator
├── verifier-system/
│   ├── backend/              # API to robustly validate ZK proofs
│   └── contracts/            # Smart contracts for on-chain verification
├── circuit/                  # Noir circuit artifact and logic
└── README.md                 # Root documentation
```

## 📚 Further Documentation

For component-specific configurations, please refer to their respective READMEs:

- [Issuer System README](./issuer-system/README.md)
- [User Portal README](./user-portal/README.md)
- [Verifier Backend README](./verifier-system/backend/README.md)
- [Verifier Contracts README](./verifier-system/contracts/README.md)

## 🤝 Contributing

This is a reference implementation for educational purposes. Feel free to:

- Report issues
- Suggest improvements
- Fork and customize

## ⚠️ Disclaimer

This is a reference implementation. For production use:
- Conduct a security audit
- Implement proper key management
- Add comprehensive logging
- Set up monitoring

## 📝 License

This project is part of a thesis on Zero-Knowledge Verifiable Credentials. MIT License.

---

**Built with:**
- Next.js 16 • Noir.js • TypeScript • Tailwind CSS • Foundry
