"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, RefreshCw, Send } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button, LinkButton, Panel, StatusMessage } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";
import { formatDate, shortAddress } from "@/lib/format";
import { loadAccountSnapshot, type AccountSnapshot } from "@/lib/stellar/account";
import { stellarConfig } from "@/lib/stellar/config";

export default function DashboardPage() {
  const router = useRouter();
  const { session, fundTestnetWallet } = useWallet();
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [funding, setFunding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const publicKey = session.metadata?.publicKey;

  const refresh = useCallback(async () => {
    if (!publicKey) return;
    setBusy(true);
    setError("");
    try {
      setSnapshot(await loadAccountSnapshot(publicKey));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load account data.");
    } finally {
      setBusy(false);
    }
  }, [publicKey]);

  async function copyAddress() {
    if (!publicKey) return;
    await navigator.clipboard.writeText(publicKey);
    setMessage("Address copied.");
  }

  async function fund() {
    setFunding(true);
    setError("");
    setMessage("");
    try {
      await fundTestnetWallet();
      setMessage("Friendbot funding requested. Refresh after the ledger closes.");
      await refresh();
    } catch (fundError) {
      setError(fundError instanceof Error ? fundError.message : "Unable to request testnet funding.");
    } finally {
      setFunding(false);
    }
  }

  useEffect(() => {
    if (session.status === "empty") router.replace("/create");
    if (session.status === "locked") router.replace("/login");
  }, [router, session.status]);

  useEffect(() => {
    if (session.status === "unlocked") {
      void refresh();
    }
  }, [session.status, publicKey, refresh]);

  const metadata = session.metadata;

  if (session.status !== "unlocked" || !publicKey || !metadata) {
    return (
      <AppShell>
        <Panel>Checking wallet state...</Panel>
      </AppShell>
    );
  }

  const xlm = snapshot?.balances.find((balance) => balance.asset === "XLM");

  return (
    <AppShell>
      <div className="grid gap-6">
        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Panel className="grid gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-aqua">Dashboard</p>
                <h1 className="mt-2 text-3xl font-bold text-ink">{metadata.username}</h1>
              </div>
              <Button type="button" variant="secondary" onClick={refresh} disabled={busy}>
                <RefreshCw size={16} />
                {busy ? "Refreshing" : "Refresh"}
              </Button>
            </div>

            <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
              <p className="text-sm font-semibold text-graphite">Public address</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <code className="break-all rounded-md bg-white px-3 py-2 text-sm text-ink ring-1 ring-gray-200">
                  {publicKey}
                </code>
                <Button type="button" variant="secondary" onClick={copyAddress}>
                  <Copy size={16} />
                  Copy
                </Button>
              </div>
            </div>

            {message ? <StatusMessage type="success">{message}</StatusMessage> : null}
            {error ? <StatusMessage type="error">{error}</StatusMessage> : null}
          </Panel>

          <Panel className="grid content-between gap-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-graphite">Native balance</p>
              <p className="mt-3 text-5xl font-bold text-ink">{xlm?.balance ?? "0"}</p>
              <p className="mt-1 text-sm font-semibold text-graphite">XLM on {stellarConfig.network}</p>
              {snapshot && !snapshot.funded ? (
                <p className="mt-3 text-sm leading-6 text-ember">
                  This account is not funded yet. Testnet wallets can request Friendbot funding.
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/send">
                <Send size={16} />
                Send
              </LinkButton>
              {stellarConfig.network === "testnet" ? (
                <Button type="button" variant="secondary" onClick={fund} disabled={funding}>
                  <Download size={16} />
                  {funding ? "Requesting" : "Fund testnet"}
                </Button>
              ) : null}
            </div>
          </Panel>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Panel>
            <h2 className="text-xl font-bold text-ink">Balances</h2>
            <div className="mt-4 grid gap-2">
              {snapshot?.balances.length ? (
                snapshot.balances.map((balance) => (
                  <div key={`${balance.asset}-${balance.issuer ?? "native"}`} className="flex items-center justify-between gap-3 rounded-md border border-gray-100 bg-gray-50 p-3">
                    <div>
                      <p className="font-semibold text-ink">{balance.asset}</p>
                      {balance.issuer ? <p className="text-xs text-graphite">{shortAddress(balance.issuer)}</p> : null}
                    </div>
                    <p className="font-mono text-sm text-ink">{balance.balance}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-graphite">No balances to show yet.</p>
              )}
            </div>
          </Panel>

          <Panel>
            <h2 className="text-xl font-bold text-ink">Recent transactions</h2>
            <div className="mt-4 grid gap-2">
              {snapshot?.transactions.length ? (
                snapshot.transactions.map((transaction) => (
                  <a
                    key={transaction.hash}
                    className="rounded-md border border-gray-100 bg-gray-50 p-3 transition hover:border-stellar/40 hover:bg-white"
                    href={`https://stellar.expert/explorer/${stellarConfig.network}/tx/${transaction.hash}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{shortAddress(transaction.hash)}</p>
                      <span className={transaction.successful ? "text-sm text-aqua" : "text-sm text-red-600"}>
                        {transaction.successful ? "Success" : "Failed"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-graphite">
                      {formatDate(transaction.createdAt)} · {transaction.operationCount} operation{transaction.operationCount === 1 ? "" : "s"}
                    </p>
                    {transaction.memo ? <p className="mt-1 text-xs text-graphite">Memo: {transaction.memo}</p> : null}
                  </a>
                ))
              ) : (
                <p className="text-sm text-graphite">No recent transactions to show yet.</p>
              )}
            </div>
          </Panel>
        </section>
      </div>
    </AppShell>
  );
}
