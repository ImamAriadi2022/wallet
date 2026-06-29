"use client"

import { motion } from "framer-motion"
import { Banknote, ArrowUpCircle, ArrowDownCircle, Send } from "lucide-react"
import type { Account, Transaction } from "@/types"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import SavingsEmptyState from "./SavingsEmptyState"

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

interface SavingsTransactionListProps {
  recentTransactions: Transaction[]
  accounts: Account[]
}

export default function SavingsTransactionList({
  recentTransactions,
  accounts,
}: SavingsTransactionListProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Banknote className="w-4 h-4 text-orange-500" />
          Riwayat Transaksi Tabungan
        </h3>
        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
          {recentTransactions.length} transaksi
        </span>
      </div>
      {recentTransactions.length === 0 ? (
        <SavingsEmptyState />
      ) : (
        <div className="space-y-2">
          {recentTransactions.map((t) => {
            const account = accounts.find((a) => a.id === t.accountId)
            return (
              <div
                key={t.id}
                className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-4 py-3 border border-zinc-100 dark:border-zinc-800/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      t.type === "INCOME"
                        ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                        : t.type === "EXPENSE"
                          ? "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                          : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {t.type === "INCOME" ? (
                      <ArrowUpCircle className="w-4 h-4" />
                    ) : t.type === "EXPENSE" ? (
                      <ArrowDownCircle className="w-4 h-4" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{t.description}</p>
                    <p className="text-[10px] text-zinc-400">
                      {formatShortDate(t.transactionDate)} &middot; {account?.name || "—"}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-extrabold ${
                    t.type === "INCOME"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : t.type === "EXPENSE"
                        ? "text-red-600 dark:text-red-400"
                        : "text-blue-600 dark:text-blue-400"
                  }`}
                >
                  {t.type === "INCOME" ? "+" : t.type === "EXPENSE" ? "-" : "↔"}
                  {formatCurrency(t.amount)}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
