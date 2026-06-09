import { Account } from "@/types";

export const accounts: Account[] = [
  {
    id: "cash-wallet",
    name: "Cash Dompet",
    type: "PHYSICAL_CASH",
    balance: 750000,
    color: "#10b981",
    icon: "wallet",
  },
  {
    id: "dana",
    name: "DANA",
    type: "DIGITAL_BALANCE",
    balance: 2500000,
    institution: "DANA",
    color: "#0086d6",
    icon: "smartphone",
  },
  {
    id: "gopay",
    name: "GoPay",
    type: "DIGITAL_BALANCE",
    balance: 500000,
    institution: "Gojek",
    color: "#00a13d",
    icon: "smartphone",
  },
  {
    id: "ovo",
    name: "OVO",
    type: "DIGITAL_BALANCE",
    balance: 150000,
    institution: "OVO",
    color: "#5722b4",
    icon: "smartphone",
  },
  {
    id: "shopeepay",
    name: "ShopeePay",
    type: "DIGITAL_BALANCE",
    balance: 300000,
    institution: "Shopee",
    color: "#ee4d2d",
    icon: "smartphone",
  },
  {
    id: "seabank",
    name: "Seabank",
    type: "DIGITAL_SAVINGS",
    balance: 15000000,
    institution: "Seabank",
    color: "#00a650",
    icon: "landmark",
  },
  {
    id: "jago",
    name: "Jago",
    type: "DIGITAL_SAVINGS",
    balance: 5000000,
    institution: "Bank Jago",
    color: "#f97316",
    icon: "landmark",
  },
  {
    id: "blu",
    name: "Blu",
    type: "DIGITAL_SAVINGS",
    balance: 7500000,
    institution: "BCB Blu",
    color: "#1d4ed8",
    icon: "landmark",
  },
  {
    id: "binance",
    name: "Binance",
    type: "CRYPTO",
    balance: 45000000,
    institution: "Binance",
    color: "#f0b90b",
    icon: "bitcoin",
  },
  {
    id: "ibkr",
    name: "IBKR",
    type: "US_STOCK",
    balance: 65000000,
    institution: "Interactive Brokers",
    color: "#2563eb",
    icon: "trending-up",
  },
];

export const getAccountsByType = (type: Account["type"]) =>
  accounts.filter((a) => a.type === type);

export const getTotalBalance = (type?: Account["type"]) => {
  const filtered = type ? accounts.filter((a) => a.type === type) : accounts;
  return filtered.reduce((sum, a) => sum + a.balance, 0);
};

export const getNetWorth = () => accounts.reduce((sum, a) => sum + a.balance, 0);
