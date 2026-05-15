import { Horizon } from "@stellar/stellar-sdk";
import type { BalanceLine, TransactionSummary } from "@/types/wallet";
import { getActiveNetworkConfig } from "./config";

type HorizonBalance = {
  asset_type: string;
  balance: string;
  asset_code?: string;
  asset_issuer?: string;
};

type HorizonTransaction = {
  hash: string;
  created_at: string;
  successful: boolean;
  operation_count: number;
  memo?: string;
  memo_type?: string;
};

export type AccountSnapshot = {
  funded: boolean;
  balances: BalanceLine[];
  transactions: TransactionSummary[];
};

function horizonServer() {
  return new Horizon.Server(getActiveNetworkConfig().horizonUrl);
}

function isNotFound(error: unknown): boolean {
  const maybeError = error as { response?: { status?: number } };
  return maybeError.response?.status === 404;
}

export async function loadAccountSnapshot(publicKey: string): Promise<AccountSnapshot> {
  const server = horizonServer();

  try {
    const [account, transactions] = await Promise.all([
      server.loadAccount(publicKey),
      server.transactions().forAccount(publicKey).order("desc").limit(10).call(),
    ]);

    return {
      funded: true,
      balances: account.balances.map((balance: HorizonBalance) => ({
        asset: balance.asset_type === "native" ? "XLM" : balance.asset_code ?? "Asset",
        balance: balance.balance,
        issuer: balance.asset_issuer,
      })),
      transactions: transactions.records.map((transaction: HorizonTransaction) => ({
        hash: transaction.hash,
        createdAt: transaction.created_at,
        successful: transaction.successful,
        operationCount: transaction.operation_count,
        memo:
          transaction.memo_type && transaction.memo_type !== "none"
            ? transaction.memo
            : undefined,
      })),
    };
  } catch (error) {
    if (isNotFound(error)) {
      return { funded: false, balances: [], transactions: [] };
    }
    throw error;
  }
}
