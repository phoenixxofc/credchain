# 🔗 CredChain

**Proof of work, permanently verifiable.**

CredChain is a Web3-based application that allows users to create, verify, and store proof of real-world work as verifiable on-chain credentials (NFTs). Transform your professional history into a portable, trustless identity.

## 🚀 Features

- **Connect Wallet**: Secure onboarding using MetaMask.
- **Create Proof**: 3-step wizard to document your work achievements.
- **On-Chain Verification**: Peers and clients verify your work directly via smart contracts.
- **Reputation System**: Earn points for verified credentials and unique verifiers.
- **Public Profiles**: Shareable professional identity at `/u/[wallet_address]`.
- **Dark UI**: Minimalist, high-quality charcoal interface with glassmorphic elements.

## 🛠 Tech Stack

- **Frontend**: Next.js (App Router), Tailwind CSS, Ethers.js
- **Backend**: Supabase (PostgreSQL)
- **Blockchain**: Solidity Smart Contract (Polygon/Base/Hardhat)
- **Storage**: IPFS via Pinata

## 📋 Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MetaMask browser extension
- Supabase account
- Pinata account (for IPFS)

### 2. Environment Variables
Create a `.env.local` file in the root based on `.env.example`:

```env
# Blockchain
NEXT_PUBLIC_CONTRACT_ADDRESS=your_contract_address
NEXT_PUBLIC_NETWORK_RPC=http://localhost:8545

# IPFS (Pinata)
NEXT_PUBLIC_PINATA_API_KEY=your_key
NEXT_PUBLIC_PINATA_SECRET_API_KEY=your_secret

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Smart Contract Deployment
```bash
# Install dependencies
npm install

# Compile contract
npx hardhat compile

# Run tests
npx hardhat test

# Deploy (Local node)
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

### 4. Supabase Schema
Run the SQL found in `supabase_schema.sql` in your Supabase SQL Editor to set up the required tables.

### 5. Start Application
```bash
npm run dev
```

## 🌐 Deployment

1. **Smart Contract**: Deploy to Polygon or Base Mainnet/Testnet.
2. **Database**: Use Supabase Cloud.
3. **Frontend**: Deploy to Vercel. Ensure all environment variables are added to the Vercel dashboard.

## 📄 License
MIT
