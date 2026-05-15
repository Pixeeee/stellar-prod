"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button, Field, Panel, StatusMessage } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";
import { generateMnemonic } from "@/lib/crypto/mnemonic";

const CHECK_WORDS = [2, 7, 11];

export default function CreateWalletPage() {
  const router = useRouter();
  const { createWallet } = useWallet();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mnemonic, setMnemonic] = useState("");
  const [checks, setChecks] = useState<Record<number, string>>({});
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const words = useMemo(() => mnemonic.split(" ").filter(Boolean), [mnemonic]);

  function generate() {
    setMnemonic(generateMnemonic());
    setChecks({});
    setAccepted(false);
    setError("");
  }

  async function submit() {
    setError("");
    if (!username.trim()) {
      setError("Enter an email or username.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!mnemonic) {
      setError("Generate a recovery phrase first.");
      return;
    }
    const allChecksPass = CHECK_WORDS.every(
      (index) => checks[index]?.trim().toLowerCase() === words[index],
    );
    if (!allChecksPass || !accepted) {
      setError("Confirm the requested words and acknowledge that you saved the phrase.");
      return;
    }

    setBusy(true);
    try {
      await createWallet({ username, password, mnemonic });
      router.push("/dashboard");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create wallet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto grid max-w-4xl gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-aqua">Create wallet</p>
          <h1 className="mt-2 text-3xl font-bold text-ink">Generate and encrypt a Stellar account</h1>
        </div>

        <Panel className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email or username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
            <Field label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" hint="Use 12+ characters. This password cannot be recovered." />
            <Field label="Confirm password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <div>
              <h2 className="text-lg font-bold text-ink">Recovery phrase</h2>
              <p className="text-sm text-graphite">Write these words down before continuing.</p>
            </div>
            <Button type="button" variant="secondary" onClick={generate}>
              <RefreshCw size={16} />
              {mnemonic ? "Regenerate" : "Generate"}
            </Button>
          </div>

          {words.length ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {words.map((word, index) => (
                <div key={`${word}-${index}`} className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                  <span className="mr-2 text-xs font-semibold text-graphite">{index + 1}</span>
                  <span className="font-semibold text-ink">{word}</span>
                </div>
              ))}
            </div>
          ) : null}

          {words.length ? (
            <div className="grid gap-4 border-t border-gray-100 pt-5">
              <h2 className="text-lg font-bold text-ink">Confirm saved phrase</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {CHECK_WORDS.map((index) => (
                  <Field
                    key={index}
                    label={`Word ${index + 1}`}
                    value={checks[index] ?? ""}
                    onChange={(event) => setChecks((current) => ({ ...current, [index]: event.target.value }))}
                    autoCapitalize="none"
                    autoCorrect="off"
                  />
                ))}
              </div>
              <label className="flex items-start gap-3 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-graphite">
                <input
                  className="mt-1 h-4 w-4"
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                />
                I saved this recovery phrase. Anyone with these words can control the account.
              </label>
            </div>
          ) : null}

          {error ? <StatusMessage type="error">{error}</StatusMessage> : null}

          <div className="flex justify-end">
            <Button type="button" onClick={submit} disabled={busy || !words.length}>
              <CheckCircle2 size={16} />
              {busy ? "Encrypting..." : "Create encrypted wallet"}
            </Button>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
