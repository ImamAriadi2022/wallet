"use client"

import { motion } from "framer-motion"
import { Landmark, PiggyBank, ArrowUpRight, ArrowDownRight } from "lucide-react"
import type { Account, Transaction } from "@/types"
import { formatCurrency, formatShortDate } from "@/lib/formatter"

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

interface SavingsStatsCardsProps {
  savingsAccounts: Account[]
  transactions: Transaction[]
  totalSavings: number
  SAVINGS_GOAL_TARGET: number
  savingsProgress: number
}

export default function SavingsStatsCards({
  savingsAccounts,
  transactions,
  totalSavings,
  SAVINGS_GOAL_TARGET,
  savingsProgress,
}: SavingsStatsCardsProps) {
  return (
    <>
      {/* TOTAL SAVINGS HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-600 to-amber-800 text-white p-6 md:p-8 shadow-xl shadow-orange-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-orange-200 uppercase tracking-wider">
            Total Tabungan
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalSavings)}
          </h1>
          <p className="text-orange-200/80 text-sm mt-1">
            {savingsAccounts.length} rekening tabungan
          </p>
        </div>
      </motion.div>

      {/* OVERALL SAVINGS PROGRESS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
      >
        <div className="flex items-center gap-2 mb-3">
          <PiggyBank className="w-5 h-5 text-orange-500" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Progress Tabungan</h3>
        </div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-zinc-500">Target: {formatCurrency(SAVINGS_GOAL_TARGET)}</span>
          <span className="font-bold text-zinc-900 dark:text-white">{savingsProgress.toFixed(1)}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(savingsProgress, 100)}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
          />
        </div>
        <p className="text-[10px] text-zinc-400 mt-2">
          Terkumpul {formatCurrency(totalSavings)} dari target {formatCurrency(SAVINGS_GOAL_TARGET)}
        </p>
      </motion.div>

      {/* SAVINGS ACCOUNT CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savingsAccounts.map((account) => {
          const accountTx = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
            .slice(0, 4)

          const accountProgress = (account.balance / SAVINGS_GOAL_TARGET) * 100

          return (
            <motion.div
              key={account.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  >
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{account.name}</h3>
                    <p className="text-[10px] text-zinc-400">{"Bank Digital"}</p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Saldo
                </p>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="text-zinc-400">Progress tabungan</span>
                  <span className="font-bold text-zinc-600 dark:text-zinc-400">{accountProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(accountProgress, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                    Transaksi Terbaru
                  </span>
                  {accountTx.length > 0 && (
                    <span className="text-[10px] text-zinc-400">{accountTx.length} transaksi</span>
                  )}
                </div>
                {accountTx.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-3">Belum ada transaksi</p>
                ) : (
                  <div className="space-y-2">
                    {accountTx.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-3 py-2 border border-zinc-100 dark:border-zinc-800/50"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                              t.type === "INCOME"
                                ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                                : t.type === "EXPENSE"
                                  ? "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                                  : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {t.type === "INCOME" ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t.description}</p>
                            <p className="text-[9px] text-zinc-400">{formatShortDate(t.transactionDate)}</p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-extrabold ${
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
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </motion.div>
    </>
  )
}
