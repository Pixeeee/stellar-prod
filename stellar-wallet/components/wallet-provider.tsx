"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Keypair } from "@stellar/stellar-sdk";
import { encryptMnemonic, decryptMnemonic } from "@/lib/crypto/encryption";
import { deriveStellarKeypair, validateMnemonic } from "@/lib/crypto/mnemonic";
import {
  getStoredWallet,
  primaryWalletId,
  saveStoredWallet,
  toWalletMetadata,
} from "@/lib/storage/wallet-store";
import { stellarConfig } from "@/lib/stellar/config";
import { buildSignAndSubmitPayment, requestTestnetFunding, type PaymentInput, type SubmittedTransaction } from "@/lib/stellar/transactions";
import type { StoredWallet, WalletMetadata } from "@/types/wallet";

const AUTO_LOCK_MS = 10 * 60 * 1000;

type WalletStatus = "checking" | "empty" | "locked" | "unlocked";

type WalletSession = {
  status: WalletStatus;
  metadata?: WalletMetadata;
};

type CreateWalletInput = {
  username: string;
  password: string;
  mnemonic: string;
};

type WalletContextValue = {
  session: WalletSession;
  createWallet: (input: CreateWalletInput) => Promise<void>;
  restoreWallet: (input: CreateWalletInput) => Promise<void>;
  unlockWallet: (password: string) => Promise<void>;
  logout: () => void;
  sendPayment: (input: PaymentInput) => Promise<SubmittedTransaction>;
  fundTestnetWallet: () => Promise<void>;
  refreshStoredWallet: () => Promise<void>;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

function buildStoredWallet(input: CreateWalletInput, publicKey: string, encryptedMnemonic: StoredWallet["encryptedMnemonic"]): StoredWallet {
  const now = new Date().toISOString();
  return {
    id: primaryWalletId(),
    username: input.username.trim(),
    publicKey,
    network: stellarConfig.network,
    encryptedMnemonic,
    createdAt: now,
    updatedAt: now,
  };
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const mnemonicRef = useRef<string | null>(null);
  const keypairRef = useRef<Keypair | null>(null);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [session, setSession] = useState<WalletSession>({ status: "checking" });

  const clearLockTimer = useCallback(() => {
    if (lockTimerRef.current) {
      clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  const logout = useCallback(() => {
    mnemonicRef.current = null;
    keypairRef.current = null;
    clearLockTimer();
    setSession((current) => ({
      status: current.metadata ? "locked" : "empty",
      metadata: current.metadata,
    }));
  }, [clearLockTimer]);

  const scheduleAutoLock = useCallback(() => {
    clearLockTimer();
    lockTimerRef.current = setTimeout(() => {
      logout();
    }, AUTO_LOCK_MS);
  }, [clearLockTimer, logout]);

  const refreshStoredWallet = useCallback(async () => {
    const wallet = await getStoredWallet();
    setSession(wallet ? { status: "locked", metadata: toWalletMetadata(wallet) } : { status: "empty" });
  }, []);

  useEffect(() => {
    void refreshStoredWallet();
  }, [refreshStoredWallet]);

  useEffect(() => {
    if (session.status !== "unlocked") return;

    scheduleAutoLock();
    const events = ["pointerdown", "keydown", "touchstart", "visibilitychange"];
    const reset = () => scheduleAutoLock();
    events.forEach((event) => window.addEventListener(event, reset));

    return () => {
      events.forEach((event) => window.removeEventListener(event, reset));
      clearLockTimer();
    };
  }, [clearLockTimer, scheduleAutoLock, session.status]);

  const persistUnlockedWallet = useCallback(async (input: CreateWalletInput) => {
    const normalizedMnemonic = input.mnemonic.trim().toLowerCase().replace(/\s+/g, " ");
    if (!validateMnemonic(normalizedMnemonic)) {
      throw new Error("Enter a valid BIP39 recovery phrase.");
    }
    if (input.password.length < 12) {
      throw new Error("Use a password with at least 12 characters.");
    }

    const keypair = await deriveStellarKeypair(normalizedMnemonic);
    const encryptedMnemonic = await encryptMnemonic(normalizedMnemonic, input.password);
    const wallet = buildStoredWallet(input, keypair.publicKey(), encryptedMnemonic);
    await saveStoredWallet(wallet);

    mnemonicRef.current = normalizedMnemonic;
    keypairRef.current = keypair;
    setSession({ status: "unlocked", metadata: toWalletMetadata(wallet) });
  }, []);

  const createWallet = useCallback(
    async (input: CreateWalletInput) => {
      await persistUnlockedWallet(input);
    },
    [persistUnlockedWallet],
  );

  const restoreWallet = useCallback(
    async (input: CreateWalletInput) => {
      await persistUnlockedWallet(input);
    },
    [persistUnlockedWallet],
  );

  const unlockWallet = useCallback(async (password: string) => {
    const wallet = await getStoredWallet();
    if (!wallet) {
      throw new Error("No wallet is stored in this browser.");
    }

    const mnemonic = await decryptMnemonic(wallet.encryptedMnemonic, password);
    const keypair = await deriveStellarKeypair(mnemonic);
    if (keypair.publicKey() !== wallet.publicKey) {
      throw new Error("Unlocked phrase does not match the stored wallet address.");
    }

    mnemonicRef.current = mnemonic;
    keypairRef.current = keypair;
    setSession({ status: "unlocked", metadata: toWalletMetadata(wallet) });
  }, []);

  const getUnlockedKeypair = useCallback(() => {
    if (!mnemonicRef.current || !keypairRef.current) {
      throw new Error("Wallet is locked. Unlock before signing.");
    }
    scheduleAutoLock();
    return keypairRef.current;
  }, [scheduleAutoLock]);

  const sendPayment = useCallback(
    async (input: PaymentInput) => buildSignAndSubmitPayment(getUnlockedKeypair(), input),
    [getUnlockedKeypair],
  );

  const fundTestnetWallet = useCallback(async () => {
    const publicKey = session.metadata?.publicKey;
    if (!publicKey) {
      throw new Error("No wallet address is available.");
    }
    await requestTestnetFunding(publicKey);
  }, [session.metadata?.publicKey]);

  const value = useMemo(
    () => ({
      session,
      createWallet,
      restoreWallet,
      unlockWallet,
      logout,
      sendPayment,
      fundTestnetWallet,
      refreshStoredWallet,
    }),
    [
      session,
      createWallet,
      restoreWallet,
      unlockWallet,
      logout,
      sendPayment,
      fundTestnetWallet,
      refreshStoredWallet,
    ],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used inside WalletProvider.");
  }
  return context;
}
