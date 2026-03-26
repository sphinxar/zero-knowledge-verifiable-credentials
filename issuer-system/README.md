# Issuer System - ZK-Compatible Verifiable Credentials

A complete implementation of a Verifiable Credential (VC) issuer system using **EdDSA signatures on BabyJubJub curve**, designed for zero-knowledge proof compatibility with **Noir** and **Aztec**.

## 🎯 What This System Does

1. **Issues VCs** to users based on their registration data
2. **Signs VCs** with EdDSA (BabyJubJub) - compatible with ZK circuits
3. **Provides downloadable credentials** for users to generate proofs
4. **Exposes public key endpoint** for verifiers

## 🔐 Why EdDSA & BabyJubJub?

Traditional signatures (ECDSA/RSA) require **25,000+ constraints** in ZK circuits.
**EdDSA on BabyJubJub requires only ~150 constraints** - making ZK proofs practical.

This is the **same cryptography** used by:

- Tornado Cash
- Aztec Network
- Noir circuits
- All major ZK identity protocols

## 📋 Prerequisites

- Node.js 18+ (`node --version`)
- npm or yarn
- Basic understanding of TypeScript/Next.js

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Generate Issuer Keypair

```bash
npm run generate-keys
```

This will output something like:

```
=== NEW ISSUER KEYPAIR ===
Add these to your .env.local file:

ISSUER_PRIVATE_KEY=a1b2c3d4e5f6...
ISSUER_PUBLIC_KEY_X=123456789...
ISSUER_PUBLIC_KEY_Y=987654321...

⚠️  KEEP PRIVATE KEY SECURE - NEVER COMMIT TO GIT
```

### 3. Create Environment File

```bash
cp .env.local.example .env.local
```

Then paste the generated keys into `.env.local`:

```env
ISSUER_PRIVATE_KEY=a1b2c3d4e5f6...
ISSUER_PUBLIC_KEY_X=123456789...
ISSUER_PUBLIC_KEY_Y=987654321...
```

### 4. Test Cryptographic Operations

```bash
npm run test-crypto
```

Expected output:

```
🧪 Testing EdDSA Signature & Poseidon Hash...

📄 VC Data: { birth_year: 2002, issued_at: 1709481600 }

🔢 Hashing with Poseidon...
   Hash: 12345678901234567890...

🔑 Loading issuer keypair...
   Public Key X: 11111111111111111111...
   Public Key Y: 22222222222222222222...

✍️  Signing with EdDSA...
   Signature R.x: 33333333333333333333...
   Signature R.y: 44444444444444444444...
   Signature S: 55555555555555555555...

🔍 Verifying signature...
   ✅ Signature is VALID

🧪 Testing invalid signature...
   ✅ Invalid signature correctly rejected

🎉 All cryptographic tests passed!
```

### 5. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 📁 Project Structure

```
issuer-system/
├── app/
│   ├── page.tsx              # Registration form
│   ├── success/
│   │   └── page.tsx          # VC download page
│   ├── api/
│   │   ├── issue-vc/
│   │   │   └── route.ts      # VC issuance API
│   │   └── public-key/
│   │       └── route.ts      # Public key endpoint
│   └── layout.tsx
├── lib/
│   ├── crypto/
│   │   ├── keys.ts           # Keypair generation
│   │   ├── signing.ts        # EdDSA operations
│   │   └── hashing.ts        # Poseidon hashing
│   └── vc/
│       ├── schema.ts         # VC data structures
│       ├── issuer.ts         # VC issuance logic
│       └── validator.ts      # Input validation
├── scripts/
│   ├── generate-keys.ts      # Key generation utility
│   └── test-crypto.ts        # Cryptographic tests
└── TUTORIAL.md               # Comprehensive tutorial
```

## 🔄 User Flow

1. **User visits registration page** (`/`)
2. **Fills out form**: Name, Birth Year, Email
3. **Submits form** → API validates input
4. **System generates VC**:
   - Creates VC payload (birth_year, issued_at)
   - Hashes with Poseidon
   - Signs with EdDSA
5. **User redirected to success page** (`/success`)
6. **User downloads VC** as JSON file

## 📄 VC Structure

A generated VC looks like this:

```json
{
  "birth_year": 2002,
  "issued_at": 1709481600,
  "credential_id": "550e8400-e29b-41d4-a716-446655440000",
  "issuer_pubkey": {
    "x": "12345678901234567890...",
    "y": "09876543210987654321..."
  },
  "signature": {
    "R": {
      "x": "11111111111111111111...",
      "y": "22222222222222222222..."
    },
    "S": "33333333333333333333..."
  }
}
```

## 🧪 Testing

### Test Cryptographic Operations

```bash
npm run test-crypto
```

Tests:

- ✅ Poseidon hashing
- ✅ EdDSA signing
- ✅ Signature verification
- ✅ Invalid signature rejection

### Manual Testing

1. Start dev server: `npm run dev`
2. Navigate to http://localhost:3000
3. Fill out registration form
4. Download VC
5. Verify JSON structure

## 🔐 Security Considerations

### Private Key Management

**❌ NEVER:**

- Commit `.env.local` to Git
- Hardcode private keys in code
- Share private keys
- Store keys in plain text in production

**✅ ALWAYS:**

- Use environment variables
- Rotate keys periodically
- Use HSM/KMS in production
- Keep backups securely

### Production Recommendations

For production, use:

- **AWS KMS** (Key Management Service)
- **Google Cloud KMS**
- **HashiCorp Vault**
- **Hardware Security Module (HSM)**

### Rate Limiting

Add rate limiting to prevent abuse:

```typescript
// In app/api/issue-vc/route.ts
const limiter = new RateLimiter({
  tokensPerInterval: 10,
  interval: "hour",
});
```

## 🌐 API Endpoints

### POST /api/issue-vc

Issues a new verifiable credential.

**Request:**

```json
{
  "full_name": "John Doe",
  "birth_year": 2002,
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "vc": {
    "birth_year": 2002,
    "issued_at": 1709481600,
    "credential_id": "550e8400-...",
    "issuer_pubkey": { ... },
    "signature": { ... }
  }
}
```

### GET /api/public-key

Returns the issuer's public key.

**Response:**

```json
{
  "public_key": {
    "x": "12345678901234567890...",
    "y": "09876543210987654321..."
  }
}
```

## 🚢 Deployment

### Vercel (Recommended)

```bash
vercel
```

Add environment variables in Vercel dashboard:

- Settings → Environment Variables
- Add `ISSUER_PRIVATE_KEY`

### Docker

```bash
docker build -t issuer-system .
docker run -p 3000:3000 \
  -e ISSUER_PRIVATE_KEY=$ISSUER_PRIVATE_KEY \
  issuer-system
```

### Traditional Server

```bash
npm run build
npm start
```

## 🔮 Next Steps

This issuer system is **step 1** of a complete ZK identity system:

1. ✅ **Issuer System** (You are here)
2. ⏭️ **Noir Circuit** - Write ZK proof circuit
3. ⏭️ **User Portal** - Generate proofs client-side
4. ⏭️ **Verifier System** - Validate proofs on-chain

See `TUTORIAL.md` for the complete implementation guide.

## 📚 Resources

- [Noir Documentation](https://noir-lang.org/)
- [Circom Documentation](https://docs.circom.io/)
- [BabyJubJub Curve](https://eips.ethereum.org/EIPS/eip-2494)
- [EdDSA Signature Scheme](https://en.wikipedia.org/wiki/EdDSA)

## 🤝 Contributing

This is a reference implementation for educational purposes. Feel free to:

- Report issues
- Suggest improvements
- Fork and customize

## ⚠️ Disclaimer

This is a reference implementation. For production use:

- Conduct security audit
- Implement proper key management
- Add comprehensive logging
- Set up monitoring
- Add rate limiting
- Implement proper error handling

## 📝 License

MIT License - See LICENSE file for details

---

**Built with:**

- Next.js 16
- TypeScript
- circomlibjs (EdDSA & Poseidon)
- Tailwind CSS

**Compatible with:**

- Noir circuits
- Aztec Network
- Any ZK system supporting BabyJubJub
