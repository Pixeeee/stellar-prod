import type { StoredWallet, WalletMetadata } from "@/types/wallet";
import { idbDelete, idbGet, idbPut } from "./indexed-db";

const PRIMARY_WALLET_ID: StoredWallet["id"] = "primary";

export async function getStoredWallet(): Promise<StoredWallet | undefined> {
  if (typeof indexedDB === "undefined") return undefined;
  return idbGet<StoredWallet>(PRIMARY_WALLET_ID);
}

export async function saveStoredWallet(wallet: StoredWallet): Promise<void> {
  await idbPut(wallet);
}

export async function deleteStoredWallet(): Promise<void> {
  await idbDelete(PRIMARY_WALLET_ID);
}

export function toWalletMetadata(wallet: StoredWallet): WalletMetadata {
  const { username, publicKey, network, createdAt, updatedAt } = wallet;
  return { username, publicKey, network, createdAt, updatedAt };
}

export function primaryWalletId(): StoredWallet["id"] {
  return PRIMARY_WALLET_ID;
}
