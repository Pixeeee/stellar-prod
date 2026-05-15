# Stellar Vault

A standalone, self-custodial Stellar browser wallet built with Next.js, TypeScript, Tailwind CSS, Web Crypto, IndexedDB, and the Stellar JavaScript SDK.

## What It Does

- Creates or restores a BIP39 recovery phrase in the browser.
- Derives a Stellar keypair with SEP-0005 path `m/44'/148'/0'`.
- Derives an AES-256-GCM encryption key from the user password with PBKDF2-SHA256.
- Stores only the encrypted mnemonic in IndexedDB.
- Keeps the decrypted phrase and Stellar keypair in memory only while unlocked.
- Builds, signs, and submits XLM payments locally through Stellar RPC.
- Reads balances and recent history from Horizon.
- Auto-locks after 10 minutes of inactivity.

## Setup

```bash
cd stellar-wallet
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The default network is Testnet:

```bash
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_STELLAR_TESTNET_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_STELLAR_TESTNET_HORIZON_URL=https://horizon-testnet.stellar.org
```

For Mainnet, set:

```bash
NEXT_PUBLIC_STELLAR_NETWORK=mainnet
NEXT_PUBLIC_STELLAR_MAINNET_RPC_URL=your-provider-rpc-url
NEXT_PUBLIC_STELLAR_MAINNET_HORIZON_URL=https://horizon.stellar.org
```

## Project Structure

```text
app/                       Next.js routes and page UI
components/                Reusable UI and wallet provider
lib/crypto/                Mnemonic, SEP-0005 derivation, PBKDF2, AES-GCM
lib/storage/               IndexedDB wallet record wrapper
lib/stellar/               Network config, account reads, transaction signing/submission
types/                     Wallet, storage, balance, and transaction types
```

## Usage Flows

1. Create wallet: enter username/password, generate phrase, confirm selected words, encrypt and store.
2. Unlock wallet: enter password, derive encryption key, decrypt phrase into memory, derive Stellar keypair.
3. Fund on Testnet: use the dashboard Friendbot action for a new testnet account.
4. Send XLM: enter recipient, amount, optional memo; the app builds, signs, and submits locally.
5. Logout or idle: decrypted mnemonic and keypair references are cleared from memory.

## Security Notes

This app has no backend for key management. It never sends the mnemonic or secret key to a server and never stores decrypted key material in persistent storage.

Passwords are not stored. A wrong password fails AES-GCM authentication during decrypt.

Browser wallets still inherit browser risks: malicious extensions, XSS, compromised dependencies, and device compromise can expose unlocked key material. Production deployments should add a strict Content Security Policy, dependency auditing, SRI where applicable, hardware-backed options, dedicated security review, and transaction simulation/confirmation screens for every asset type supported.

## References

- Stellar JavaScript SDK and transactions: https://developers.stellar.org/docs/tools/sdks/client-sdks
- RPC transaction submission: https://developers.stellar.org/docs/build/guides/transactions/submit-transaction-wait-js
- Send and receive payments: https://developers.stellar.org/docs/build/guides/transactions/send-and-receive-payments
- SEP-0005 derivation standard: https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0005.md
