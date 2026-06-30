"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Goal } from "@/types"

interface SavingsTabProps {
  activeGoals: Goal[]
  setGoalModalOpen: (open: boolean) => void
  setProgressModalOpen: (goal: Goal) => void
}

export default function SavingsTab({
  activeGoals,
  setGoalModalOpen,
  setProgressModalOpen
}: SavingsTabProps) {
  return (
    <motion.div
      key="savings"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Header and Add Goal */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">Daftar Target Tabungan</h3>
          <p className="text-[10px] text-zinc-500 mt-0.5">Simpan uang ke tujuan impian</p>
        </div>
        <button
          onClick={() => setGoalModalOpen(true)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Target Baru</span>
        </button>
      </div>

      {/* Goals list */}
      <div className="space-y-3">
        {activeGoals.length > 0 ? (
          activeGoals.map((goal) => {
            const progress = goal.targetValue > 0 ? Math.min((goal.currentValue / goal.targetValue) * 100, 100) : 0
            return (
              <div
                key={goal.id}
                onClick={() => setProgressModalOpen(goal)}
                className="bg-zinc-900/50 border border-zinc-800/85 rounded-2xl p-4 cursor-pointer hover:bg-zinc-900/80 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-white">{goal.title}</h4>
                    <p className="text-[9px] text-zinc-500 mt-0.5">Tempo: {goal.targetDate || "Tidak ada"}</p>
                  </div>
                  <span className="text-[9px] font-black px-2 py-0.5 bg-violet-950/40 text-violet-400 border border-violet-900/30 rounded-full">
                    Tabung
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-[9px] font-black text-zinc-400 mb-1">
                    <span>{formatCurrency(goal.currentValue)} / {formatCurrency(goal.targetValue)}</span>
                    <span>{progress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="bg-gradient-to-r from-violet-500 to-violet-700 h-2.5 rounded-full"
                    />
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-10 text-zinc-500 text-xs">Belum ada target tabungan aktif.</div>
        )}
      </div>
    </motion.div>
  )
}
