"use client"

import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface Props {
  monthlyIncome: number
  monthlyExpense: number
  incomeChange: number
  expenseChange: number
}

export default function FinanceIncomeExpense({ monthlyIncome, monthlyExpense, incomeChange, expenseChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Pemasukan Bulan Ini
          </span>
          <TrendingUp className="w-4 h-4 text-emerald-500" />
        </div>
        <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
          {formatCurrency(monthlyIncome)}
        </p>
        <div className="flex items-center gap-1 mt-1">
          {incomeChange >= 0 ? (
            <ArrowUpRight className="w-3 h-3 text-emerald-500" />
          ) : (
            <ArrowDownRight className="w-3 h-3 text-red-500" />
          )}
          <span className={`text-[10px] font-bold ${incomeChange >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {incomeChange >= 0 ? "+" : ""}
            {incomeChange.toFixed(1)}%
          </span>
          <span className="text-[10px] text-zinc-400">dari bulan lalu</span>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Pengeluaran Bulan Ini
          </span>
          <TrendingDown className="w-4 h-4 text-red-500" />
        </div>
        <p className="text-2xl font-extrabold text-red-600 dark:text-red-400">{formatCurrency(monthlyExpense)}</p>
        <div className="flex items-center gap-1 mt-1">
          {expenseChange <= 0 ? (
            <ArrowDownRight className="w-3 h-3 text-emerald-500" />
          ) : (
            <ArrowUpRight className="w-3 h-3 text-red-500" />
          )}
          <span className={`text-[10px] font-bold ${expenseChange <= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {expenseChange >= 0 ? "+" : ""}
            {expenseChange.toFixed(1)}%
          </span>
          <span className="text-[10px] text-zinc-400">dari bulan lalu</span>
        </div>
      </div>
    </div>
  )
}
