"use client"

import { useMemo } from "react"
import { useApp } from "@/context/AppContext"
import { formatCurrency } from "@/lib/formatter"
import type { Account } from "@/types"

const currentYear: number = 2026
const currentMonth: number = 6

export function useFinance() {
  const { accounts, transactions, goals, holdings } = useApp()

  const netWorth = useMemo(() => accounts.reduce((s, a) => s + (a?.balance || 0), 0), [accounts])

  const cashFisik = useMemo(
    () => accounts.filter((a) => a?.type === "PHYSICAL_CASH").reduce((s, a) => s + (a?.balance || 0), 0),
    [accounts]
  )
  const saldoDigital = useMemo(
    () => accounts.filter((a) => a?.type === "DIGITAL_BALANCE").reduce((s, a) => s + (a?.balance || 0), 0),
    [accounts]
  )
  const tabungan = useMemo(
    () => accounts.filter((a) => a?.type === "DIGITAL_SAVINGS").reduce((s, a) => s + (a?.balance || 0), 0),
    [accounts]
  )
  const investasi = useMemo(
    () => accounts.filter((a) => a?.type === "CRYPTO" || a?.type === "US_STOCK").reduce((s, a) => s + (a?.balance || 0), 0),
    [accounts]
  )

  const isCurrentMonth = (date: string) => {
    const [y, m] = date.split("-")
    return Number(y) === currentYear && Number(m) === currentMonth
  }

  const isPrevMonth = (date: string) => {
    const [y, m] = date.split("-")
    if (currentMonth === 1) return Number(y) === currentYear - 1 && Number(m) === 12
    return Number(y) === currentYear && Number(m) === currentMonth - 1
  }

  const monthlyIncome = useMemo(
    () => transactions.filter((t) => t?.type === "INCOME" && isCurrentMonth(t?.transactionDate || "")).reduce((s, t) => s + (t?.amount || 0), 0),
    [transactions]
  )
  const monthlyExpense = useMemo(
    () => transactions.filter((t) => t?.type === "EXPENSE" && isCurrentMonth(t?.transactionDate || "")).reduce((s, t) => s + (t?.amount || 0), 0),
    [transactions]
  )
  const monthlyIncomePrev = useMemo(
    () => transactions.filter((t) => t?.type === "INCOME" && isPrevMonth(t?.transactionDate || "")).reduce((s, t) => s + (t?.amount || 0), 0),
    [transactions]
  )
  const monthlyExpensePrev = useMemo(
    () => transactions.filter((t) => t?.type === "EXPENSE" && isPrevMonth(t?.transactionDate || "")).reduce((s, t) => s + (t?.amount || 0), 0),
    [transactions]
  )

  const incomeChange = monthlyIncomePrev > 0 ? ((monthlyIncome - monthlyIncomePrev) / monthlyIncomePrev) * 100 : 0
  const expenseChange = monthlyExpensePrev > 0 ? ((monthlyExpense - monthlyExpensePrev) / monthlyExpensePrev) * 100 : 0

  const sortedGoals = useMemo(
    () =>
      goals
        .filter((g) => !g?.category || g.category === "FINANCE")
        .map((g) => ({
          ...g,
          progress: g.targetValue > 0 ? (g.currentValue / g.targetValue) * 100 : 0,
        }))
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 3),
    [goals]
  )

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => (b?.transactionDate || "").localeCompare(a?.transactionDate || ""))
        .slice(0, 5),
    [transactions]
  )

  const accountMap = useMemo(() => new Map<string, Account>(accounts.map((a) => [a.id, a])), [accounts])

  const totalInvestmentValue = useMemo(
    () => holdings.reduce((s, h) => s + ((h?.quantity || 0) * (h?.currentPrice || 0)), 0),
    [holdings]
  )
  const totalInvestmentPL = useMemo(
    () =>
      holdings.reduce(
        (s, h) => s + (((h?.currentPrice || 0) - (h?.averagePrice || 0)) * (h?.quantity || 0)),
        0
      ),
    [holdings]
  )

  const formatCompactCurrency = (value: number) => {
    const abs = Math.abs(value)
    const prefix = value < 0 ? "-" : ""
    if (abs >= 1000000) return `${prefix}Rp${(abs / 1000000).toFixed(1)}jt`
    if (abs >= 1000) return `${prefix}Rp${(abs / 1000).toFixed(0)}rb`
    return formatCurrency(value)
  }

  return {
    netWorth,
    cashFisik,
    saldoDigital,
    tabungan,
    investasi,
    monthlyIncome,
    monthlyExpense,
    incomeChange,
    expenseChange,
    sortedGoals,
    recentTransactions,
    accountMap,
    totalInvestmentValue,
    totalInvestmentPL,
    holdings,
    formatCompactCurrency,
    accounts,
  }
}
