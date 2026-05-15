"use client";

import { ArrowRight, KeyRound, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { LinkButton, Panel } from "@/components/ui";
import { useWallet } from "@/components/wallet-provider";

export default function HomePage() {
  const { session } = useWallet();
  const hasWallet = session.status === "locked" || session.status === "unlocked";

  return (
    <AppShell>
      <section className="grid gap-8 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-aqua ring-1 ring-aqua/20">
            <ShieldCheck size={16} />
            Local keys. Local signing. No extension.
          </div>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-bold tracking-normal text-ink sm:text-6xl">
              Stellar Vault
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-graphite">
              A standalone browser wallet for Stellar accounts. Your recovery phrase is generated in the browser, encrypted with your password, and stored only on this device.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {session.status === "unlocked" ? (
              <LinkButton href="/dashboard">
                Open dashboard
                <ArrowRight size={16} />
              </LinkButton>
            ) : hasWallet ? (
              <LinkButton href="/login">
                Unlock wallet
                <ArrowRight size={16} />
              </LinkButton>
            ) : (
              <LinkButton href="/create">
                Create wallet
                <ArrowRight size={16} />
              </LinkButton>
            )}
            <LinkButton href="/restore" variant="secondary">
              Restore phrase
            </LinkButton>
          </div>
        </div>

        <Panel className="grid gap-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-graphite">Security model</p>
              <h2 className="mt-1 text-2xl font-bold text-ink">Self-custody by default</h2>
            </div>
            <Sparkles className="text-ember" />
          </div>
          {[
            ["BIP39 phrase", "Generated locally and never transmitted."],
            ["PBKDF2 + AES-GCM", "Password-derived encryption for IndexedDB storage."],
            ["Memory-only unlock", "The decrypted phrase is cleared on lock or timeout."],
            ["Stellar SDK signing", "Transactions are built, signed, and submitted locally."],
          ].map(([title, text]) => (
            <div key={title} className="flex gap-3 rounded-md border border-gray-100 bg-gray-50 p-4">
              {title === "BIP39 phrase" ? <KeyRound className="mt-1 text-stellar" size={18} /> : <LockKeyhole className="mt-1 text-aqua" size={18} />}
              <div>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-graphite">{text}</p>
              </div>
            </div>
          ))}
        </Panel>
      </section>
    </AppShell>
  );
}
