"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button, Field, LinkButton, Panel, StatusMessage } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";
import { shortAddress } from "@/lib/format";

export default function LoginPage() {
  const router = useRouter();
  const { session, unlockWallet } = useWallet();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await unlockWallet(password);
      router.push("/dashboard");
    } catch (unlockError) {
      setError(unlockError instanceof Error ? unlockError.message : "Unable to unlock wallet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-xl">
        <Panel>
          <form className="grid gap-5" onSubmit={submit}>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-aqua">Unlock</p>
              <h1 className="mt-2 text-3xl font-bold text-ink">Decrypt your wallet locally</h1>
              {session.metadata ? (
                <p className="mt-2 text-sm text-graphite">
                  {session.metadata.username} · {shortAddress(session.metadata.publicKey)}
                </p>
              ) : (
                <p className="mt-2 text-sm text-graphite">No wallet is stored in this browser yet.</p>
              )}
            </div>

            {session.status === "empty" ? (
              <div className="flex flex-wrap gap-3">
                <LinkButton href="/create">Create wallet</LinkButton>
                <LinkButton href="/restore" variant="secondary">Restore phrase</LinkButton>
              </div>
            ) : (
              <>
                <Field
                  label="Password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
                {error ? <StatusMessage type="error">{error}</StatusMessage> : null}
                <Button type="submit" disabled={busy || !password}>
                  <LockKeyhole size={16} />
                  {busy ? "Decrypting..." : "Unlock wallet"}
                </Button>
              </>
            )}
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}
