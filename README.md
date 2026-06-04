# Minimal Decentralized P2P E-Commerce (MVP)

Minimal working prototype with:
- `frontend/`: Next.js UI (MetaMask wallet login, list products, view products, buy via escrow)
- `backend/`: Express API (create/list products using a JSON file)
- `contracts/`: Hardhat + Solidity escrow contract

## Prereqs
- Node.js 18+ (recommended)
- MetaMask browser extension

## 1) Install deps

```bash
cd contracts
npm install

cd ../backend
npm install

cd ../frontend
npm install
```

## 2) Run a local Ethereum node + deploy contract

In one terminal:

```bash
cd contracts
npm run node
```

In a second terminal:

```bash
cd contracts
npm run deploy:local
```

Copy the printed escrow contract address into `frontend/.env.local` as `NEXT_PUBLIC_CONTRACT_ADDRESS`.

## 3) Start backend API

```bash
cd backend
copy .env.example .env
npm run dev
```

Backend runs at `http://localhost:4000`.

## 4) Start frontend

```bash
cd frontend
copy .env.local.example .env.local
# edit .env.local and set NEXT_PUBLIC_CONTRACT_ADDRESS to your deployed address
npm run dev
```

Frontend runs at `http://localhost:3000`.

## 5) MetaMask setup (local)
- In MetaMask, add a network:
  - **Name**: Hardhat Local
  - **RPC**: `http://127.0.0.1:8545`
  - **Chain ID**: `31337`
  - **Currency**: ETH
- Import one (or two) Hardhat accounts using the private keys printed by `npm run node`
  - Use one account as **seller** (lists product)
  - Use another account as **buyer** (buys product)

## How the escrow works (minimal)
- Buyer calls `createEscrow(orderId, seller)` and sends ETH (price).
- Buyer calls `confirmDelivery(orderId)` to mark as delivered.
- Seller calls `withdraw(orderId)` after confirmation to receive ETH.

## Notes
- This is an MVP: no production security, no indexing, no persistent order DB.
- Products are stored in `backend/data/products.json` (created at runtime).
