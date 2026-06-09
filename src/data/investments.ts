import { Holding } from "@/types";

export const cryptoHoldings: Holding[] = [
  {
    id: "c1",
    symbol: "BTC",
    name: "Bitcoin",
    assetType: "CRYPTO",
    quantity: 0.025,
    averageBuyPrice: 650000000,
    currentPrice: 720000000,
    change24h: 2.4,
  },
  {
    id: "c2",
    symbol: "ETH",
    name: "Ethereum",
    assetType: "CRYPTO",
    quantity: 0.5,
    averageBuyPrice: 35000000,
    currentPrice: 38000000,
    change24h: -1.2,
  },
  {
    id: "c3",
    symbol: "SOL",
    name: "Solana",
    assetType: "CRYPTO",
    quantity: 5,
    averageBuyPrice: 1200000,
    currentPrice: 1450000,
    change24h: 5.8,
  },
  {
    id: "c4",
    symbol: "BNB",
    name: "BNB",
    assetType: "CRYPTO",
    quantity: 0.3,
    averageBuyPrice: 4500000,
    currentPrice: 4800000,
    change24h: 0.8,
  },
];

export const stockHoldings: Holding[] = [
  {
    id: "s1",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetType: "US_STOCK",
    quantity: 10,
    averageBuyPrice: 175000000,
    currentPrice: 198000000,
    change24h: 1.5,
  },
  {
    id: "s2",
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    assetType: "US_STOCK",
    quantity: 5,
    averageBuyPrice: 450000000,
    currentPrice: 520000000,
    change24h: 3.2,
  },
  {
    id: "s3",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    assetType: "US_STOCK",
    quantity: 8,
    averageBuyPrice: 280000000,
    currentPrice: 310000000,
    change24h: -0.5,
  },
  {
    id: "s4",
    symbol: "AMZN",
    name: "Amazon.com Inc.",
    assetType: "US_STOCK",
    quantity: 6,
    averageBuyPrice: 150000000,
    currentPrice: 165000000,
    change24h: 0.7,
  },
];

export const getCryptoTotalValue = () =>
  cryptoHoldings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);

export const getCryptoTotalCost = () =>
  cryptoHoldings.reduce((sum, h) => sum + h.quantity * h.averageBuyPrice, 0);

export const getStockTotalValue = () =>
  stockHoldings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);

export const getStockTotalCost = () =>
  stockHoldings.reduce((sum, h) => sum + h.quantity * h.averageBuyPrice, 0);

export const getTotalInvestmentValue = () =>
  getCryptoTotalValue() + getStockTotalValue();

export const getTotalInvestmentPL = () =>
  getTotalInvestmentValue() - (getCryptoTotalCost() + getStockTotalCost());
