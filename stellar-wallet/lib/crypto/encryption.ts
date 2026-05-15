import type { EncryptedMnemonic, KdfParams } from "@/types/wallet";
import { base64ToBytes, bytesToBase64, toArrayBuffer } from "./encoding";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const DEFAULT_ITERATIONS = 600_000;

function getCrypto(): Crypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto is required for wallet encryption.");
  }
  return globalThis.crypto;
}

async function deriveAesKey(password: string, params: KdfParams): Promise<CryptoKey> {
  const crypto = getCrypto();
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(base64ToBytes(params.salt)),
      iterations: params.iterations,
      hash: params.hash,
    },
    passwordKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptMnemonic(
  mnemonic: string,
  password: string,
): Promise<EncryptedMnemonic> {
  const crypto = getCrypto();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const kdf: KdfParams = {
    name: "PBKDF2",
    hash: "SHA-256",
    iterations: DEFAULT_ITERATIONS,
    salt: bytesToBase64(salt),
  };
  const key = await deriveAesKey(password, kdf);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    key,
    encoder.encode(mnemonic),
  );

  return {
    version: 1,
    kdf,
    cipher: "AES-256-GCM",
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptMnemonic(
  encryptedMnemonic: EncryptedMnemonic,
  password: string,
): Promise<string> {
  const key = await deriveAesKey(password, encryptedMnemonic.kdf);
  try {
    const plaintext = await getCrypto().subtle.decrypt(
      { name: "AES-GCM", iv: toArrayBuffer(base64ToBytes(encryptedMnemonic.iv)) },
      key,
      toArrayBuffer(base64ToBytes(encryptedMnemonic.ciphertext)),
    );
    return decoder.decode(plaintext);
  } catch {
    throw new Error("Unable to unlock wallet. Check your password and try again.");
  }
}
