export interface BudgetBreakdownDTO {
  transport: number
  accommodation: number
  food: number
  tourism: number
  shopping: number
  emergencyFund: number
  other: number
}

export interface TripBudgetAnalysisDTO {
  totalBudget: number
  totalSaved: number
  totalSpent: number
  remainingBudget: number
  savingsProgress: number
  breakdown: BudgetBreakdownDTO
}
