"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type { Account, Transaction, Goal, Holding, Debt } from "@/types"

interface FinanceContextType {
  accounts: Account[]
  transactions: Transaction[]
  goals: Goal[]
  holdings: Holding[]
  debts: Debt[]

  addTransaction: (t: Transaction) => Promise<Transaction | null>
  updateTransaction: (transactionId: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (transactionId: string) => Promise<void>
  updateAccountBalance: (accountId: string, newBalance: number) => Promise<void>
  addAccount: (a: Account) => Promise<Account | null>
  updateAccount: (accountId: string, updates: Partial<Account>) => Promise<void>
  deleteAccount: (accountId: string) => Promise<void>

  refreshAccounts: () => Promise<void>
  refreshTransactions: () => Promise<void>
  refreshGoals: () => Promise<void>
  refreshDebts: () => Promise<void>
  addGoal: (g: Goal) => Promise<void>
  addGoalProgress: (goalId: string, amount: number) => Promise<void>
  addGoalMilestone: (goalId: string, title: string) => Promise<void>
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>
  deleteGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>
  updateGoal: (goalId: string, updatedGoal: Partial<Goal>) => Promise<void>
  deleteGoal: (goalId: string) => Promise<void>

  addHolding: (h: Holding) => Promise<void>
  updateHolding: (holdingId: string, updates: Partial<Holding>) => Promise<void>
  deleteHolding: (holdingId: string) => Promise<void>

  addDebt: (d: Debt) => Promise<void>
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>
  deleteDebt: (id: string) => Promise<void>
  payDebt: (id: string, paymentAmount: number) => Promise<void>
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [debts, setDebts] = useState<Debt[]>([])

  const refreshAccounts = useCallback(async () => {
    try {
      const res = await apiClient.get<Account[]>('/api/finance/accounts')
      if (res.success && res.data) {
        setAccounts(res.data)
      }
    } catch (err) {
      console.error("Failed to refresh accounts:", err)
    }
  }, [])

  const refreshTransactions = useCallback(async () => {
    try {
      const res = await apiClient.get<Transaction[]>('/api/finance/transactions?limit=100')
      if (res.success && res.data) {
        setTransactions(res.data)
      }
    } catch (err) {
      console.error("Failed to refresh transactions:", err)
    }
  }, [])

  const refreshGoals = useCallback(async () => {
    try {
      const res = await apiClient.get<Goal[]>('/api/goals')
      if (res.success && res.data) {
        setGoals(res.data)
      }
    } catch (err) {
      console.error("Failed to refresh goals:", err)
    }
  }, [])

  const refreshDebts = useCallback(async () => {
    try {
      const res = await apiClient.get<Debt[]>('/api/finance/debts')
      if (res.success && res.data) {
        setDebts(res.data)
      }
    } catch (err) {
      console.error("Failed to refresh debts:", err)
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn) {
      setAccounts([])
      setTransactions([])
      setGoals([])
      setHoldings([])
      setDebts([])
      return
    }

    const loadFinanceData = async () => {
      try {
        const [accRes, txRes, goalRes, holdingRes, debtRes] = await Promise.all([
          apiClient.get<Account[]>('/api/finance/accounts'),
          apiClient.get<Transaction[]>('/api/finance/transactions?limit=100'),
          apiClient.get<Goal[]>('/api/goals'),
          apiClient.get<Holding[]>('/api/finance/holdings'),
          apiClient.get<Debt[]>('/api/finance/debts')
        ])

        if (accRes.success && accRes.data) setAccounts(accRes.data)
        if (txRes.success && txRes.data) setTransactions(txRes.data)
        if (goalRes.success && goalRes.data) setGoals(goalRes.data)
        if (holdingRes.success && holdingRes.data) setHoldings(holdingRes.data)
        if (debtRes.success && debtRes.data) setDebts(debtRes.data)
      } catch (err) {
        console.error("Failed to load finance data:", err)
      }
    }

    loadFinanceData()
  }, [isLoggedIn])

  const addTransaction = useCallback(async (t: Transaction) => {
    const res = await apiClient.post<Transaction>('/api/finance/transactions', t)
    if (res.success && res.data != null) {
      setTransactions((prev) => [res.data as Transaction, ...prev])
      return res.data as Transaction
    }
    return null
  }, [])

  const updateTransaction = useCallback(async (transactionId: string, updates: Partial<Transaction>) => {
    const res = await apiClient.put<Transaction>(`/api/finance/transactions/${transactionId}`, updates)
    if (res.success && res.data != null) {
      setTransactions((prev) => prev.map((t) => (t.id === transactionId ? res.data as Transaction : t)))
    }
  }, [])

  const deleteTransaction = useCallback(async (transactionId: string) => {
    const res = await apiClient.delete(`/api/finance/transactions/${transactionId}`)
    if (res.success) {
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId))
    }
  }, [])

  const updateAccountBalance = useCallback(async (accountId: string, newBalance: number) => {
    const res = await apiClient.put<Account>(`/api/finance/accounts/${accountId}`, { balance: newBalance })
    if (res.success && res.data != null) {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data as Account : a)))
    }
  }, [])

  const addAccount = useCallback(async (a: Account) => {
    const res = await apiClient.post<Account>('/api/finance/accounts', a)
    if (res.success && res.data != null) {
      setAccounts((prev) => [...prev, res.data as Account])
      return res.data as Account
    }
    return null
  }, [])

  const updateAccount = useCallback(async (accountId: string, updates: Partial<Account>) => {
    const res = await apiClient.put<Account>(`/api/finance/accounts/${accountId}`, updates)
    if (res.success && res.data != null) {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data as Account : a)))
    }
  }, [])

  const deleteAccount = useCallback(async (accountId: string) => {
    const res = await apiClient.delete(`/api/finance/accounts/${accountId}`)
    if (res.success) {
      setAccounts((prev) => prev.filter((a) => a.id !== accountId))
    }
  }, [])

  const addGoal = useCallback(async (g: Goal) => {
    const res = await apiClient.post<Goal>('/api/goals', g)
    if (res.success && res.data) {
      setGoals((prev) => [...prev, res.data!])
    }
  }, [])

  const addGoalProgress = useCallback(async (goalId: string, amount: number) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}/progress`, { amount })
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    }
  }, [])

  const addGoalMilestone = useCallback(async (goalId: string, title: string) => {
    const res = await apiClient.post<Goal>(`/api/goals/${goalId}/milestones`, { title })
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    }
  }, [])

  const toggleGoalMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}/milestones/${milestoneId}/toggle`, {})
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    }
  }, [])

  const deleteGoalMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    const res = await apiClient.delete(`/api/goals/milestones/${milestoneId}?goalId=${goalId}`)
    if (res.success) {
      setGoals((prev) => prev.map((g) => {
        if (g.id === goalId) {
          return {
            ...g,
            milestones: (g.milestones || []).filter((m) => m.id !== milestoneId)
          }
        }
        return g
      }))
    }
  }, [])

  const updateGoal = useCallback(async (goalId: string, updatedGoal: Partial<Goal>) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}`, updatedGoal)
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    }
  }, [])

  const deleteGoal = useCallback(async (goalId: string) => {
    const res = await apiClient.delete(`/api/goals/${goalId}`)
    if (res.success) {
      setGoals((prev) => prev.filter((g) => g.id !== goalId))
    }
  }, [])

  const addHolding = useCallback(async (h: Holding) => {
    const res = await apiClient.post<Holding>('/api/finance/holdings', h)
    if (res.success && res.data != null) {
      setHoldings((prev) => [...prev, res.data as Holding])
    }
  }, [])

  const updateHolding = useCallback(async (holdingId: string, updates: Partial<Holding>) => {
    const res = await apiClient.put<Holding>(`/api/finance/holdings/${holdingId}`, updates)
    if (res.success && res.data != null) {
      setHoldings((prev) => prev.map((h) => (h.id === holdingId ? res.data as Holding : h)))
    }
  }, [])

  const deleteHolding = useCallback(async (holdingId: string) => {
    const res = await apiClient.delete(`/api/finance/holdings/${holdingId}`)
    if (res.success) {
      setHoldings((prev) => prev.filter((h) => h.id !== holdingId))
    }
  }, [])

  const addDebt = useCallback(async (d: Debt) => {
    const res = await apiClient.post<Debt>('/api/finance/debts', d)
    if (res.success && res.data != null) {
      setDebts((prev) => [res.data as Debt, ...prev])
    }
  }, [])

  const deleteDebt = useCallback(async (id: string) => {
    const res = await apiClient.delete(`/api/finance/debts/${id}`)
    if (res.success) {
      setDebts((prev) => prev.filter((d) => d.id !== id))
    }
  }, [])

  const updateDebt = useCallback(async (id: string, updates: Partial<Debt>) => {
    const res = await apiClient.put<Debt>(`/api/finance/debts/${id}`, updates)
    if (res.success && res.data != null) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data as Debt : d)))
    }
  }, [])

  const payDebt = useCallback(async (id: string, paymentAmount: number) => {
    const res = await apiClient.put<Debt>(`/api/debts/${id}/pay`, { paymentAmount })
    if (res.success && res.data != null) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data as Debt : d)))
    }
  }, [])

  return (
    <FinanceContext.Provider
      value={{
        accounts, transactions, goals, holdings, debts,
        addTransaction, updateTransaction, deleteTransaction,
        updateAccountBalance, addAccount, updateAccount, deleteAccount,
        refreshAccounts, refreshTransactions, refreshGoals, refreshDebts,
        addGoal, addGoalProgress, addGoalMilestone, toggleGoalMilestone, deleteGoalMilestone,
        updateGoal, deleteGoal,
        addHolding, updateHolding, deleteHolding,
        addDebt, updateDebt, deleteDebt, payDebt,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider")
  return ctx
}
