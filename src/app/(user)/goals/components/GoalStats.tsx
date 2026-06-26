"use client"

import { motion } from "framer-motion"
import { Sparkles } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import GoalProgressBar from "./GoalProgressBar"

interface GoalStatsProps {
  totalFinancialCurrent: number
  totalFinancialTarget: number
  overallFinancialProgress: number
  completedGoalsCount: number
  totalGoalsCount: number
  itemVariants: any
}

export default function GoalStats({
  totalFinancialCurrent,
  totalFinancialTarget,
  overallFinancialProgress,
  completedGoalsCount,
  totalGoalsCount,
  itemVariants,
}: GoalStatsProps) {
  return (
    <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm md:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Tabungan Keuangan Global
            </span>
            <p className="text-base font-black text-zinc-900 dark:text-white mt-0.5">
              {formatCurrency(totalFinancialCurrent)} / {formatCurrency(totalFinancialTarget)}
            </p>
          </div>
          <span className="text-sm font-black text-violet-600 dark:text-violet-450">
            {overallFinancialProgress.toFixed(0)}%
          </span>
        </div>
        <GoalProgressBar progress={Math.min(overallFinancialProgress, 100)} gradient />
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
            Sasaran Tercapai
          </span>
          <h4 className="text-xl font-black text-zinc-900 dark:text-white">
            {completedGoalsCount} <span className="text-zinc-450 text-xs font-semibold">dari {totalGoalsCount}</span>
          </h4>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center border border-amber-100 dark:border-amber-900/30 shadow-inner">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
      </div>
    </motion.div>
  )
}
