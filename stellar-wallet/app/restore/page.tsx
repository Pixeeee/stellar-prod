"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button, Field, Panel, StatusMessage, TextArea } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";

export default function RestorePage() {
  const router = useRouter();
  const { restoreWallet } = useWallet();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mnemonic, setMnemonic] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await restoreWallet({ username, password, mnemonic });
      router.push("/dashboard");
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "Unable to restore wallet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <Panel>
          <form className="grid gap-5" onSubmit={submit}>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-aqua">Restore</p>
              <h1 className="mt-2 text-3xl font-bold text-ink">Import a BIP39 recovery phrase</h1>
              <p className="mt-2 text-sm leading-6 text-graphite">
                The phrase is validated, converted to a Stellar account using SEP-0005 path m/44&apos;/148&apos;/0&apos;, encrypted, and stored in IndexedDB.
              </p>
            </div>
            <Field label="Email or username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
            <TextArea
              label="Recovery phrase"
              value={mnemonic}
              onChange={(event) => setMnemonic(event.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
              <Field label="Confirm password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
            </div>
            {error ? <StatusMessage type="error">{error}</StatusMessage> : null}
            <Button type="submit" disabled={busy}>
              <RotateCcw size={16} />
              {busy ? "Encrypting..." : "Restore encrypted wallet"}
            </Button>
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}
