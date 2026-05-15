export type KdfParams = {
  name: "PBKDF2";
  hash: "SHA-256";
  iterations: number;
  salt: string;
};

export type EncryptedMnemonic = {
  version: 1;
  kdf: KdfParams;
  cipher: "AES-256-GCM";
  iv: string;
  ciphertext: string;
};

export type StoredWallet = {
  id: "primary";
  username: string;
  publicKey: string;
  network: "testnet" | "mainnet";
  encryptedMnemonic: EncryptedMnemonic;
  createdAt: string;
  updatedAt: string;
};

export type WalletMetadata = Pick<
  StoredWallet,
  "username" | "publicKey" | "network" | "createdAt" | "updatedAt"
>;

export type BalanceLine = {
  asset: string;
  balance: string;
  issuer?: string;
};

export type TransactionSummary = {
  hash: string;
  createdAt: string;
  successful: boolean;
  operationCount: number;
  memo?: string;
};
