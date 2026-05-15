"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontal } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button, Field, LinkButton, Panel, StatusMessage } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";
import { shortAddress } from "@/lib/format";

export default function SendPage() {
  const router = useRouter();
  const { session, sendPayment } = useWallet();
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hash, setHash] = useState("");

  useEffect(() => {
    if (session.status === "empty") router.replace("/create");
    if (session.status === "locked") router.replace("/login");
  }, [router, session.status]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setHash("");
    setBusy(true);
    try {
      const result = await sendPayment({ destination, amount, memo });
      setHash(result.hash);
      setDestination("");
      setAmount("");
      setMemo("");
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Unable to send transaction.");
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
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-aqua">Send XLM</p>
              <h1 className="mt-2 text-3xl font-bold text-ink">Build, sign, and submit locally</h1>
              {session.metadata ? (
                <p className="mt-2 text-sm text-graphite">From {shortAddress(session.metadata.publicKey)}</p>
              ) : null}
            </div>

            <Field
              label="Recipient address"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            <div className="grid gap-4 sm:grid-cols-[1fr_0.7fr]">
              <Field label="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="10.0000000" />
              <Field label="Memo" value={memo} onChange={(event) => setMemo(event.target.value)} maxLength={28} placeholder="Optional" />
            </div>

            {error ? <StatusMessage type="error">{error}</StatusMessage> : null}
            {hash ? (
              <StatusMessage type="success">
                Submitted transaction {shortAddress(hash)}.{" "}
                <LinkButton className="ml-2 h-8 px-3" href="/dashboard" variant="secondary">
                  View dashboard
                </LinkButton>
              </StatusMessage>
            ) : null}

            <div className="flex flex-wrap justify-end gap-3">
              <LinkButton href="/dashboard" variant="secondary">Cancel</LinkButton>
              <Button type="submit" disabled={busy || !destination || !amount}>
                <SendHorizontal size={16} />
                {busy ? "Submitting..." : "Sign and send"}
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}
