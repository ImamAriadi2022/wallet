export enum AccountType {
  CASH = "CASH",
  BANK = "BANK",
  EWALLET = "EWALLET",
  INVESTMENT = "INVESTMENT",
  CRYPTO = "CRYPTO",
  OTHER = "OTHER",
  PHYSICAL_CASH = "PHYSICAL_CASH",
  DIGITAL_BALANCE = "DIGITAL_BALANCE",
  DIGITAL_SAVINGS = "DIGITAL_SAVINGS",
  US_STOCK = "US_STOCK",
}

export enum TransactionType {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE",
  TRANSFER = "TRANSFER",
}

export enum TaskStatus {
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  REVIEW = "REVIEW",
  DONE = "DONE",
  CANCELLED = "CANCELLED",
}

export enum TaskPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum GoalCategory {
  FINANCE = "FINANCE",
  PERSONAL = "PERSONAL",
}

export enum GoalStatus {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum TripStatus {
  PLANNING = "PLANNING",
  SAVING = "SAVING",
  READY = "READY",
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum DebtType {
  DEBT = "DEBT",
  RECEIVABLE = "RECEIVABLE",
}

export enum DebtStatus {
  ACTIVE = "ACTIVE",
  PAID = "PAID",
  OVERDUE = "OVERDUE",
}

export enum TeamMemberRole {
  ADMIN = "ADMIN",
  MEMBER = "MEMBER",
  VIEWER = "VIEWER",
}

export enum ProjectStatus {
  PLANNING = "PLANNING",
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum HoldingType {
  GOLD = "GOLD",
  CRYPTO = "CRYPTO",
  STOCK = "STOCK",
  MUTUAL_FUND = "MUTUAL_FUND",
  PROPERTY = "PROPERTY",
  OTHER = "OTHER",
  US_STOCK = "US_STOCK",
}

export enum NotificationCategory {
  TASK = "TASK",
  GOAL = "GOAL",
  PROJECT = "PROJECT",
  TRAVEL = "TRAVEL",
  WISHLIST = "WISHLIST",
  FINANCE = "FINANCE",
  TEAM = "TEAM",
  AI = "AI",
  SUBSCRIPTION = "SUBSCRIPTION",
  SYSTEM = "SYSTEM",
  ANNOUNCEMENT = "ANNOUNCEMENT",
}

export enum NotificationPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}
