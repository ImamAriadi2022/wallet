"use client"

import { motion } from "framer-motion"
import { Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react"
import type { Account, Transaction } from "@/types"
import { formatCurrency, formatShortDate } from "@/lib/formatter"

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

interface CashStatsCardsProps {
  cashAccounts: Account[]
  transactions: Transaction[]
  totalCash: number
}

export default function CashStatsCards({ cashAccounts, transactions, totalCash }: CashStatsCardsProps) {
  return (
    <>
      {/* TOTAL CASH HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-green-800 text-white p-6 md:p-8 shadow-xl shadow-emerald-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-emerald-200 uppercase tracking-wider">
            Total Cash Fisik
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalCash)}
          </h1>
          <p className="text-emerald-200/80 text-sm mt-1">
            {cashAccounts.length} akun fisik aktif
          </p>
        </div>
      </motion.div>

      {/* ACCOUNT CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cashAccounts.map((account) => {
          const accountTx = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
            .slice(0, 5)

          return (
            <motion.div
              key={account.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  >
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {account.name}
                    </h3>
                    <p className="text-[10px] text-zinc-400">Akun Fisik</p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </span>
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
                  <p className="text-xs text-zinc-400 text-center py-4">Belum ada transaksi</p>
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
