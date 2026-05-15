import {
  Asset,
  BASE_FEE,
  Keypair,
  Memo,
  Operation,
  rpc,
  StrKey,
  Transaction,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { getActiveNetworkConfig, stellarConfig } from "./config";

export type PaymentInput = {
  destination: string;
  amount: string;
  memo?: string;
};

export type SubmittedTransaction = {
  hash: string;
  ledger?: number;
  status: string;
};

function rpcServer() {
  return new rpc.Server(getActiveNetworkConfig().rpcUrl);
}

function normalizeAmount(amount: string): string {
  const trimmed = amount.trim();
  if (!/^\d+(\.\d{1,7})?$/.test(trimmed)) {
    throw new Error("Amount must be a positive number with up to 7 decimal places.");
  }
  if (Number(trimmed) <= 0) {
    throw new Error("Amount must be greater than zero.");
  }
  return trimmed;
}

function assertValidDestination(destination: string): void {
  if (!StrKey.isValidEd25519PublicKey(destination.trim())) {
    throw new Error("Recipient must be a valid Stellar public address.");
  }
}

export async function submitSignedTransaction(
  transaction: Transaction,
): Promise<SubmittedTransaction> {
  const server = rpcServer();
  const response = await server.sendTransaction(transaction);

  if (response.status !== "PENDING") {
    throw new Error(`Transaction was not accepted by RPC: ${response.status}`);
  }

  let result = await server.getTransaction(response.hash);
  for (let attempt = 0; result.status === "NOT_FOUND" && attempt < 12; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    result = await server.getTransaction(response.hash);
  }

  if (result.status === "SUCCESS") {
    return {
      hash: response.hash,
      ledger: result.ledger,
      status: result.status,
    };
  }

  throw new Error(`Transaction failed or timed out with status: ${result.status}`);
}

export async function buildSignAndSubmitPayment(
  sourceKeypair: Keypair,
  input: PaymentInput,
): Promise<SubmittedTransaction> {
  assertValidDestination(input.destination);
  const amount = normalizeAmount(input.amount);
  const config = getActiveNetworkConfig();
  const sourceAccount = await rpcServer().getAccount(sourceKeypair.publicKey());

  let builder = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: config.networkPassphrase,
  }).addOperation(
    Operation.payment({
      destination: input.destination.trim(),
      asset: Asset.native(),
      amount,
    }),
  );

  const memo = input.memo?.trim();
  if (memo) {
    if (new TextEncoder().encode(memo).length > 28) {
      throw new Error("Text memos are limited to 28 bytes on Stellar.");
    }
    builder = builder.addMemo(Memo.text(memo));
  }

  const transaction = builder.setTimeout(180).build();
  transaction.sign(sourceKeypair);
  return submitSignedTransaction(transaction);
}

export async function requestTestnetFunding(publicKey: string): Promise<void> {
  if (stellarConfig.network !== "testnet") {
    throw new Error("Friendbot funding is available only on Testnet.");
  }
  const response = await fetch(
    `${getActiveNetworkConfig().friendbotUrl}?addr=${encodeURIComponent(publicKey)}`,
  );
  if (!response.ok) {
    throw new Error(`Friendbot request failed with HTTP ${response.status}.`);
  }
}
