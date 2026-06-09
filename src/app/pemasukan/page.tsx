"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { transactions } from "@/data/transactions"
import { formatCurrency, formatDate } from "@/lib/formatter"
import {
  TrendingUp,
  Calendar,
  BarChart3,
  Receipt,
  Wallet,
} from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

const PemasukanPage = () => {
  const currentYear = 2026
  const currentMonth = 6

  const incomeTransactions = useMemo(
    () => transactions.filter((t) => t.type === "INCOME"),
    []
  )

  const totalYear = useMemo(
    () => incomeTransactions
      .filter((t) => t.date.startsWith(`${currentYear}-`))
      .reduce((sum, t) => sum + t.amount, 0),
    [incomeTransactions, currentYear]
  )

  const totalMonth = useMemo(
    () => incomeTransactions
      .filter((t) => t.date.startsWith(
        `${currentYear}-${String(currentMonth).padStart(2, "0")}-`
      ))
      .reduce((sum, t) => sum + t.amount, 0),
    [incomeTransactions, currentYear, currentMonth]
  )

  const monthsWithData = useMemo(() => {
    const months = new Set(
      incomeTransactions
        .filter((t) => t.date.startsWith(`${currentYear}-`))
        .map((t) => t.date.slice(0, 7))
    )
    return months.size || 1
  }, [incomeTransactions, currentYear])

  const monthlyAvg = useMemo(
    () => totalYear / monthsWithData,
    [totalYear, monthsWithData]
  )

  const sortedTransactions = useMemo(
    () => [...incomeTransactions].sort((a, b) => b.date.localeCompare(a.date)),
    [incomeTransactions]
  )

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
            Pemasukan
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Lacak seluruh pemasukan dan pendapatanmu
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Update</span>
        </div>
      </motion.div>

      {/* SUMMARY CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Pemasukan Tahun Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalYear)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Tahun {currentYear}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Pemasukan Bulan Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalMonth)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Bulan Juni 2026</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Rata-rata Bulanan
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(monthlyAvg)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Rata-rata per bulan</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Jumlah Transaksi
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {incomeTransactions.length}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Total transaksi pemasukan</p>
        </div>
      </motion.div>

      {/* TRANSACTION TABLE */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-500" />
            Riwayat Pemasukan
          </h3>
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
            {incomeTransactions.length} transaksi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800/80">
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Tanggal
                </th>
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Judul
                </th>
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Kategori
                </th>
                <th className="text-right text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTransactions.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-zinc-50 dark:border-zinc-900/60 last:border-none"
                >
                  <td className="py-3 pr-4">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {formatDate(t.date)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.title}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                      {t.category || "—"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{formatCurrency(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default PemasukanPage
