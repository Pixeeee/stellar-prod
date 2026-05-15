import { generateMnemonic as createBip39Mnemonic, mnemonicToSeedSync, validateMnemonic as validateBip39Mnemonic } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english";
import { Keypair } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
import { concatBytes, hardenedIndex, toArrayBuffer } from "./encoding";

const STELLAR_DERIVATION_PATH = "m/44'/148'/0'";

async function hmacSha512(key: Uint8Array | string, data: Uint8Array): Promise<Uint8Array> {
  const rawKey = typeof key === "string" ? new TextEncoder().encode(key) : key;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(rawKey),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, toArrayBuffer(data));
  return new Uint8Array(signature);
}

async function deriveSlip10Ed25519(seed: Uint8Array, path: number[]): Promise<Uint8Array> {
  let digest = await hmacSha512("ed25519 seed", seed);
  let key = digest.slice(0, 32);
  let chainCode = digest.slice(32);

  for (const segment of path) {
    digest = await hmacSha512(
      chainCode,
      concatBytes(new Uint8Array([0]), key, hardenedIndex(segment)),
    );
    key = digest.slice(0, 32);
    chainCode = digest.slice(32);
  }

  return key;
}

export function generateMnemonic(): string {
  return createBip39Mnemonic(wordlist, 128);
}

export function validateMnemonic(mnemonic: string): boolean {
  return validateBip39Mnemonic(mnemonic.trim().toLowerCase(), wordlist);
}

export async function deriveStellarKeypair(mnemonic: string): Promise<Keypair> {
  const normalizedMnemonic = mnemonic.trim().toLowerCase().replace(/\s+/g, " ");
  if (!validateMnemonic(normalizedMnemonic)) {
    throw new Error("The recovery phrase is not a valid BIP39 mnemonic.");
  }

  const seed = mnemonicToSeedSync(normalizedMnemonic);
  const rawSeed = await deriveSlip10Ed25519(seed, [44, 148, 0]);
  return Keypair.fromRawEd25519Seed(Buffer.from(rawSeed));
}

export function getDefaultDerivationPath(): string {
  return STELLAR_DERIVATION_PATH;
}
