"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Brain, DollarSign, BarChart2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import AdvisorFinance from "./AdvisorFinance"
import AdvisorGoals from "./AdvisorGoals"

export default function AIAdvisor() {
  const { aiConsents, accounts, transactions, goals } = useApp()
  const [selectedAdvisor, setSelectedAdvisor] = useState<"finance" | "goals">("finance")

  const cashAccounts = accounts.filter(a => a.type === "PHYSICAL_CASH" || a.type === "DIGITAL_BALANCE")
  const totalCash = cashAccounts.reduce((sum, a) => sum + a.balance, 0)
  const expenseTransactions = transactions.filter(t => t.type === "EXPENSE")
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)

  const formatIDR = (num: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num)

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col h-full">
      <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
        <Brain className="w-4 h-4 text-violet-500" />
        NEXAI Advisor
      </h3>

      <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 p-1 rounded-xl mt-3">
        <button
          onClick={() => setSelectedAdvisor("finance")}
          className={`py-2 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            selectedAdvisor === "finance" ? "bg-violet-600 text-white shadow-sm" : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-900"
          }`}
        >
          <DollarSign className="w-3 h-3" />
          <span>Financial Advisor</span>
        </button>
        <button
          onClick={() => setSelectedAdvisor("goals")}
          className={`py-2 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            selectedAdvisor === "goals" ? "bg-violet-600 text-white shadow-sm" : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-900"
          }`}
        >
          <BarChart2 className="w-3 h-3" />
          <span>Goal Advisor</span>
        </button>
      </div>

      <div className="flex-1 mt-4">
        <AnimatePresence mode="wait">
          {selectedAdvisor === "finance" ? (
            <AdvisorFinance
              isConsented={aiConsents.analyzeData}
              totalCash={totalCash}
              totalExpense={totalExpense}
              formatIDR={formatIDR}
            />
          ) : (
            <AdvisorGoals
              isConsented={aiConsents.analyzeData}
              goals={goals}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
