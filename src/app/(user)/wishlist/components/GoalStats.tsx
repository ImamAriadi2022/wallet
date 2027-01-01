"use client"

import { motion } from "framer-motion"
import { Sparkles, Target, Activity } from "lucide-react"

interface GoalStatsProps {
  completedGoalsCount: number
  totalGoalsCount: number
  itemVariants: any
}

export default function GoalStats({
  completedGoalsCount,
  totalGoalsCount,
  itemVariants,
}: GoalStatsProps) {
  const activeCount = totalGoalsCount - completedGoalsCount
  const overallProgress = totalGoalsCount > 0 ? (completedGoalsCount / totalGoalsCount) * 100 : 0

  return (
    <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
            Total Target
          </span>
          <h4 className="text-xl font-black text-zinc-900 dark:text-white">
            {totalGoalsCount} <span className="text-zinc-400 text-xs font-semibold">Sasaran</span>
          </h4>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-violet-500/10 dark:bg-violet-950/40 text-violet-500 flex items-center justify-center border border-violet-100 dark:border-violet-900/30 shadow-inner">
          <Target className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
            Dalam Proses
          </span>
          <h4 className="text-xl font-black text-zinc-900 dark:text-white">
            {activeCount} <span className="text-zinc-400 text-xs font-semibold">Aktif</span>
          </h4>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center border border-blue-100 dark:border-blue-900/30 shadow-inner">
          <Activity className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-555">
            Sasaran Tercapai
          </span>
          <h4 className="text-xl font-black text-zinc-900 dark:text-white">
            {completedGoalsCount} <span className="text-zinc-400 text-xs font-semibold">Selesai ({overallProgress.toFixed(0)}%)</span>
          </h4>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/30 shadow-inner">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
      </div>
    </motion.div>
  )
}
