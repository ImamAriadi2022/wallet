"use client"

import { motion } from "framer-motion"
import { getAccountsByType, getTotalBalance } from "@/data/accounts"
import { transactions } from "@/data/transactions"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import { Smartphone, ArrowUpRight, ArrowDownRight, ChevronRight } from "lucide-react"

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

const SaldoDigitalPage = () => {
  const digitalAccounts = getAccountsByType("DIGITAL_BALANCE")
  const totalDigital = getTotalBalance("DIGITAL_BALANCE")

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
            Saldo Digital
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola saldo digital
          </p>
        </div>
      </motion.div>

      {/* TOTAL DIGITAL HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-800 text-white p-6 md:p-8 shadow-xl shadow-blue-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-blue-200 uppercase tracking-wider">
            Total Saldo Digital
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalDigital)}
          </h1>
          <p className="text-blue-200/80 text-sm mt-1">
            {digitalAccounts.length} dompet digital aktif
          </p>
        </div>
      </motion.div>

      {/* ACCOUNT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {digitalAccounts.map((account) => {
          const accountTransactions = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)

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
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {account.name}
                    </h3>
                    <p className="text-[10px] text-zinc-400">{account.institution || "Dompet Digital"}</p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </span>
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
                  <p className="text-xs text-zinc-400 text-center py-4">Belum ada transaksi</p>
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

export default SaldoDigitalPage
