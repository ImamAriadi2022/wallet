"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Target, ChevronRight, PiggyBank } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Goal } from "@/types"

interface GoalWithProgress extends Goal {
  progress: number
}

interface Props {
  goals: GoalWithProgress[]
}

export default function FinanceGoals({ goals }: Props) {
  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <Target className="w-4 h-4 text-violet-500" />
          Financial Goals
        </h3>
        <Link
          href="/wishlist"
          className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
        >
          <span>Lihat Semua</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      {goals.length > 0 ? (
        <div className="space-y-4">
          {goals.map((g) => {
            const progress = Math.min(g.progress ?? 0, 100)
            return (
              <div key={g.id} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">{g.title}</span>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: g.color || "#7c3aed" }}
                  />
                </div>
                <p className="text-[10px] text-zinc-400">
                  {formatCurrency(g.currentValue)} / {formatCurrency(g.targetValue)}
                </p>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
          <PiggyBank className="w-8 h-8" />
          <p className="text-xs">Belum ada goals</p>
        </div>
      )}
    </div>
  )
}
