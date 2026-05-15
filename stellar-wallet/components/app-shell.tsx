"use client";

import { Copy, Lock, LogOut, Send, Wallet } from "lucide-react";
import Link from "next/link";
import { useWallet } from "./wallet-provider";
import { Button } from "./ui";
import { shortAddress } from "@/lib/format";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, logout } = useWallet();
  const publicKey = session.metadata?.publicKey;

  async function copyAddress() {
    if (publicKey) {
      await navigator.clipboard.writeText(publicKey);
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-gray-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-ink text-white">
              <Wallet size={18} />
            </span>
            Stellar Vault
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            {session.status === "unlocked" ? (
              <>
                <Link className="rounded-md px-3 py-2 text-sm font-semibold text-graphite hover:bg-mist" href="/dashboard">
                  Dashboard
                </Link>
                <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-graphite hover:bg-mist" href="/send">
                  <Send size={16} />
                  Send
                </Link>
                {publicKey ? (
                  <Button type="button" variant="secondary" onClick={copyAddress} title="Copy public address">
                    <Copy size={16} />
                    {shortAddress(publicKey)}
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" onClick={logout}>
                  <LogOut size={16} />
                  Lock
                </Button>
              </>
            ) : (
              <>
                <Link className="rounded-md px-3 py-2 text-sm font-semibold text-graphite hover:bg-mist" href="/create">
                  Create
                </Link>
                <Link className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-graphite hover:bg-mist" href="/login">
                  <Lock size={16} />
                  Unlock
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </main>
  );
}
