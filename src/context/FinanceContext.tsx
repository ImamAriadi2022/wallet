"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type { Account, Transaction, Goal, Holding, Debt } from "@/types"

interface FinanceContextType {
  accounts: Account[]
  transactions: Transaction[]
  goals: Goal[]
  holdings: Holding[]
  debts: Debt[]

  addTransaction: (t: Transaction) => Promise<void>
  updateTransaction: (transactionId: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (transactionId: string) => Promise<void>
  updateAccountBalance: (accountId: string, newBalance: number) => Promise<void>
  addAccount: (a: Account) => Promise<void>
  updateAccount: (accountId: string, updates: Partial<Account>) => Promise<void>
  deleteAccount: (accountId: string) => Promise<void>

  addGoal: (g: Goal) => Promise<void>
  addGoalProgress: (goalId: string, amount: number) => Promise<void>
  addGoalMilestone: (goalId: string, title: string) => Promise<void>
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>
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
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [debts, setDebts] = useState<Debt[]>([])

  const addTransaction = useCallback(async (t: Transaction) => {
    const res = await apiClient.post<Transaction>('/api/transactions', t)
    if (res.success && res.data) {
      setTransactions((prev) => [res.data!, ...prev])
    }
  }, [])

  const updateTransaction = useCallback(async (transactionId: string, updates: Partial<Transaction>) => {
    const res = await apiClient.put<Transaction>(`/api/transactions/${transactionId}`, updates)
    if (res.success && res.data) {
      setTransactions((prev) => prev.map((t) => (t.id === transactionId ? res.data! : t)))
    }
  }, [])

  const deleteTransaction = useCallback(async (transactionId: string) => {
    const res = await apiClient.delete(`/api/transactions/${transactionId}`)
    if (res.success) {
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId))
    }
  }, [])

  const updateAccountBalance = useCallback(async (accountId: string, newBalance: number) => {
    const res = await apiClient.put<Account>(`/api/accounts/${accountId}`, { balance: newBalance })
    if (res.success && res.data) {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data! : a)))
    }
  }, [])

  const addAccount = useCallback(async (a: Account) => {
    const res = await apiClient.post<Account>('/api/accounts', a)
    if (res.success && res.data) {
      setAccounts((prev) => [...prev, res.data!])
    }
  }, [])

  const updateAccount = useCallback(async (accountId: string, updates: Partial<Account>) => {
    const res = await apiClient.put<Account>(`/api/accounts/${accountId}`, updates)
    if (res.success && res.data) {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data! : a)))
    }
  }, [])

  const deleteAccount = useCallback(async (accountId: string) => {
    const res = await apiClient.delete(`/api/accounts/${accountId}`)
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
    const res = await apiClient.post<Holding>('/api/holdings', h)
    if (res.success && res.data) {
      setHoldings((prev) => [...prev, res.data!])
    }
  }, [])

  const updateHolding = useCallback(async (holdingId: string, updates: Partial<Holding>) => {
    const res = await apiClient.put<Holding>(`/api/holdings/${holdingId}`, updates)
    if (res.success && res.data) {
      setHoldings((prev) => prev.map((h) => (h.id === holdingId ? res.data! : h)))
    }
  }, [])

  const deleteHolding = useCallback(async (holdingId: string) => {
    const res = await apiClient.delete(`/api/holdings/${holdingId}`)
    if (res.success) {
      setHoldings((prev) => prev.filter((h) => h.id !== holdingId))
    }
  }, [])

  const addDebt = useCallback(async (d: Debt) => {
    const res = await apiClient.post<Debt>('/api/debts', d)
    if (res.success && res.data) {
      setDebts((prev) => [res.data!, ...prev])
    }
  }, [])

  const deleteDebt = useCallback(async (id: string) => {
    const res = await apiClient.delete(`/api/debts/${id}`)
    if (res.success) {
      setDebts((prev) => prev.filter((d) => d.id !== id))
    }
  }, [])

  const updateDebt = useCallback(async (id: string, updates: Partial<Debt>) => {
    const res = await apiClient.put<Debt>(`/api/debts/${id}`, updates)
    if (res.success && res.data) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data! : d)))
    }
  }, [])

  const payDebt = useCallback(async (id: string, paymentAmount: number) => {
    const res = await apiClient.put<Debt>(`/api/debts/${id}/pay`, { paymentAmount })
    if (res.success && res.data) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data! : d)))
    }
  }, [])

  return (
    <FinanceContext.Provider
      value={{
        accounts, transactions, goals, holdings, debts,
        addTransaction, updateTransaction, deleteTransaction,
        updateAccountBalance, addAccount, updateAccount, deleteAccount,
        addGoal, addGoalProgress, addGoalMilestone, toggleGoalMilestone,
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
