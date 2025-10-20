# Agentic Credential Suite

Production-ready Next.js platform for issuing, governing and verifying academic degree certificates. The stack combines Gemini 2.0 Flash for AI-powered data extraction, MongoDB for secure persistence, PPTX template automation and optional blockchain notarisation to guarantee tamper evidence.

## Features
- **Issuer onboarding with admin approval** – Prospective issuers submit details that remain locked until an administrator approves them. JWT-secured sessions maintain zero-trust hygiene.
- **Unified PPTX themes** – Admins upload PowerPoint templates containing placeholders (for example `{NAME}`, `{DATE_OF_BIRTH}`, `{CANDIDATE_IMAGE}`). Every issued certificate inherits the theme automatically.
- **Automated certificate generation** – Issuers fill candidate metadata, optionally upload portraits, and receive a freshly rendered PPTX document. Files are stored on S3 (or local fallback) alongside keccak-256 hashes.
- **Blockchain anchoring** – Certificate hashes can be notarised via a configurable smart contract using `BLOCKCHAIN_RPC_URL`, `BLOCKCHAIN_CONTRACT_ADDRESS` and a signer `BLOCKCHAIN_PRIVATE_KEY`.
- **AI verification portal** – Citizens upload an existing certificate; Gemini 2.0 Flash extracts key data, MongoDB records are compared, blockchain hashes checked and a trust score returned in real time.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Provide configuration values:
   - `MONGODB_URI` – MongoDB Atlas connection string
   - `JWT_SECRET` – 32+ char secret for JWT cookie signing
   - `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` – bootstrap administrator account
   - `GEMINI_API_KEY` – Google Generative AI key for Gemini 2.0 Flash
   - `NEXT_PUBLIC_APP_URL` – Public origin (e.g. `https://agentic-xxxx.vercel.app`)
   - Optional storage + blockchain variables for S3 + smart contract integration
4. Run locally:
   ```bash
   npm run dev
   ```

## Security Model
- HTTP-only JWT cookies protect issuer/admin sessions.
- Admin-only APIs guard template management and issuer approvals.
- Issuer accounts remain inactive until approved by an administrator.
- Certificate payloads store hashes and blockchain transaction receipts to detect tampering.
- Verification logs are persisted for auditing.

## Deployment
The app is Vercel-ready. Build and deploy with:
```bash
npm run build
npm run start # optional preflight
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-9a032ce3
```

## Tech Stack
- Next.js App Router (React 18, Tailwind via CSS @import)
- MongoDB official driver
- JWT + bcrypt authentication
- docxtemplater + pizzip for PPTX templating
- Google Generative AI SDK for Gemini 2.0 Flash
- ethers.js for blockchain anchoring
- AWS SDK v3 (S3) with local disk fallback for asset storage

Enjoy secure, AI-native credential verification.
