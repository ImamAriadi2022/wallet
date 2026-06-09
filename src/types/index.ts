export interface SocialEvent {
  id: number;
  date: string;
  category: string;
  person: string;
  location: string;
  amount: number;
  note: string;
}

export type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";
export type AccountType = "PHYSICAL_CASH" | "DIGITAL_BALANCE" | "DIGITAL_SAVINGS" | "CRYPTO" | "US_STOCK";
export type AssetType = "CRYPTO" | "US_STOCK";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  institution?: string;
  color?: string;
  icon?: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  category?: string;
  title: string;
  amount: number;
  type: TransactionType;
  date: string;
  notes?: string;
}

export interface IncomeCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon?: string;
  color?: string;
}

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  assetType: AssetType;
  quantity: number;
  averageBuyPrice: number;
  currentPrice: number;
  change24h?: number;
}

export interface Trip {
  id: string;
  name: string;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  destination: string;
}

export interface WeddingEvent {
  id: string;
  personName: string;
  eventType: string;
  eventDate: string;
  location: string;
  amount: number;
  accountId: string;
  notes?: string;
}
