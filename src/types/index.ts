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

export type GoalCategory = "FINANCIAL" | "CAREER" | "EDUCATION" | "PROJECT" | "LIFE";

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon?: string;
  color?: string;
  category?: GoalCategory;
  notes?: string;
  milestones?: GoalMilestone[];
  relatedTasks?: string[];
  relatedProjects?: string[];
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
  savings: number;
  status: "Saving" | "Ready" | "Active" | "Completed";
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

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  status: "Backlog" | "Todo" | "In Progress" | "Review" | "Done";
  dueDate: string;
  labels: string[];
  projectId?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  progress: number;
  status: "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD";
  color: string;
}

export interface OfflineStoreDetails {
  name: string;
  location: string;
  contact?: string;
  notes?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  category: string;
  estimatedPrice: number;
  currentPrice: number;
  marketplaceLinks: { name: string; url: string }[];
  offlineStore?: OfflineStoreDetails;
  notes?: string;
  isPurchased: boolean;
}

export interface ActivityLog {
  id: string;
  type: "FINANCE" | "TASK" | "PROJECT" | "SOCIAL" | "TRAVEL";
  title: string;
  description: string;
  timestamp: string;
}

export interface UserProfile {
  name: string;
  email: string;
  username: string;
  bio: string;
  avatar: string;
  plan: "Free" | "Pro" | "Team" | "AI Premium";
}

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

export interface Team {
  id: string;
  name: string;
  description: string;
  members: TeamMember[];
  projects: string[]; // project ids
  tasks: string[]; // task ids
}

export interface TrustedDevice {
  id: string;
  deviceName: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface LoginHistoryEntry {
  id: string;
  timestamp: string;
  ipAddress: string;
  location: string;
  device: string;
  status: "Success" | "Failed";
}

export interface ActiveSession {
  id: string;
  device: string;
  location: string;
  ipAddress: string;
  startedAt: string;
}

export interface AIAccessHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  accessedData: string[];
}

export interface FeatureFlags {
  ENABLE_BILLING: boolean;
  ENABLE_PAYMENT_GATEWAY: boolean;
  ENABLE_PREMIUM_FEATURES: boolean;
  ENABLE_TEAMS: boolean;
  ENABLE_AI_PREMIUM: boolean;
}

export interface AIConsents {
  analyzeData: boolean;
  analyzeFinance: boolean;
  analyzeGoals: boolean;
  analyzeTasks: boolean;
  analyzeWishlist: boolean;
}

export interface NotificationItem {
  id: string;
  category: "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI";
  title: string;
  description: string;
  time: string;
  unread: boolean;
}
