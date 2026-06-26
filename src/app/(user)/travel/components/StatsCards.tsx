"use client"

import { motion } from "framer-motion"
import { Wallet, PiggyBank, TrendingUp } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface StatsCardsProps {
  totalBudget: number
  totalSavings: number
  totalSpent: number
}

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
}

export default function StatsCards({ totalBudget, totalSavings, totalSpent }: StatsCardsProps) {
  return (
    <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Budget Rencana
          </span>
          <div className="p-1.5 rounded-xl bg-violet-500/10 text-violet-500">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-zinc-900 dark:text-white">
          {formatCurrency(totalBudget)}
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Tabungan Terkumpul
          </span>
          <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-500">
            <PiggyBank className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-amber-605 dark:text-amber-400">
          {formatCurrency(totalSavings)}
        </p>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Pengeluaran Aktual
          </span>
          <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
          {formatCurrency(totalSpent)}
        </p>
      </div>
    </motion.div>
  )
}
