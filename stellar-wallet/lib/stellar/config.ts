import { Networks } from "@stellar/stellar-sdk";

export type StellarNetworkName = "testnet" | "mainnet";

const selectedNetwork =
  process.env.NEXT_PUBLIC_STELLAR_NETWORK === "mainnet" ? "mainnet" : "testnet";

export const stellarConfig = {
  network: selectedNetwork as StellarNetworkName,
  testnet: {
    rpcUrl:
      process.env.NEXT_PUBLIC_STELLAR_TESTNET_RPC_URL ??
      "https://soroban-testnet.stellar.org",
    horizonUrl:
      process.env.NEXT_PUBLIC_STELLAR_TESTNET_HORIZON_URL ??
      "https://horizon-testnet.stellar.org",
    networkPassphrase: Networks.TESTNET,
    friendbotUrl: "https://friendbot.stellar.org",
  },
  mainnet: {
    rpcUrl: process.env.NEXT_PUBLIC_STELLAR_MAINNET_RPC_URL ?? "",
    horizonUrl:
      process.env.NEXT_PUBLIC_STELLAR_MAINNET_HORIZON_URL ??
      "https://horizon.stellar.org",
    networkPassphrase: Networks.PUBLIC,
    friendbotUrl: null,
  },
} as const;

export function getActiveNetworkConfig() {
  const config = stellarConfig[stellarConfig.network];
  if (stellarConfig.network === "mainnet" && !config.rpcUrl) {
    throw new Error("Set NEXT_PUBLIC_STELLAR_MAINNET_RPC_URL before using Mainnet.");
  }
  return config;
}
