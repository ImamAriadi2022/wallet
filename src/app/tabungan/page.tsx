"use client"

import { motion } from "framer-motion"
import { getAccountsByType, getTotalBalance } from "@/data/accounts"
import { transactions } from "@/data/transactions"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import { Landmark, PiggyBank, ArrowUpRight, ArrowDownRight, ChevronRight } from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

const TabunganPage = () => {
  const savingsAccounts = getAccountsByType("DIGITAL_SAVINGS")
  const totalSavings = getTotalBalance("DIGITAL_SAVINGS")

  const savingsGoalTarget = 50000000
  const savingsProgress = (totalSavings / savingsGoalTarget) * 100

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Tabungan
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola tabungan bank digital
          </p>
        </div>
      </motion.div>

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
          <span className="font-semibold text-zinc-500">Target: {formatCurrency(savingsGoalTarget)}</span>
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
          Terkumpul {formatCurrency(totalSavings)} dari target {formatCurrency(savingsGoalTarget)}
        </p>
      </motion.div>

      {/* SAVINGS ACCOUNT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savingsAccounts.map((account) => {
          const accountTransactions = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 4)

          const accountProgress = (account.balance / savingsGoalTarget) * 100

          return (
            <motion.div
              key={account.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              {/* ACCOUNT HEADER */}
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
                    <p className="text-[10px] text-zinc-400">{account.institution || "Bank Digital"}</p>
                  </div>
                </div>
              </div>

              {/* BALANCE */}
              <div className="mb-4">
                <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Saldo
                </p>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </p>
              </div>

              {/* PROGRESS BAR */}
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

              {/* RECENT TRANSACTIONS */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                    Transaksi Terbaru
                  </span>
                  {accountTransactions.length > 0 && (
                    <span className="text-[10px] text-zinc-400">{accountTransactions.length} transaksi</span>
                  )}
                </div>
                {accountTransactions.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-3">Belum ada transaksi</p>
                ) : (
                  <div className="space-y-2">
                    {accountTransactions.map((t) => (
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
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t.title}</p>
                            <p className="text-[9px] text-zinc-400">{formatShortDate(t.date)}</p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-extrabold ${
                            t.type === "INCOME"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {t.type === "INCOME" ? "+" : "-"}
                          {formatCurrency(t.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* VIEW ALL LINK */}
              {accountTransactions.length > 0 && (
                <button className="mt-3 w-full flex items-center justify-center gap-1 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  Lihat Semua Transaksi
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

export default TabunganPage
