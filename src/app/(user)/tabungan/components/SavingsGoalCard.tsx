"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Target, PiggyBank, Plus, Minus, Pencil, Trash2 } from "lucide-react"
import type { Goal } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface SavingsGoalCardProps {
  goal: Goal
  onSetor: (goalId: string) => void
  onTarik: (goalId: string) => void
  onEdit: (goal: Goal) => void
  onDelete: (goal: Goal) => void
}

export default function SavingsGoalCard({ goal, onSetor, onTarik, onEdit, onDelete }: SavingsGoalCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const progress = goal.targetValue > 0 ? (goal.currentValue / goal.targetValue) * 100 : 0
  const remaining = Math.max(0, goal.targetValue - goal.currentValue)
  const isDone = goal.currentValue >= goal.targetValue

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: `${goal.color || "#7c3aed"}15`,
            color: goal.color || "#7c3aed",
          }}
        >
          <Target className="w-4 h-4" />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs font-black text-zinc-900 dark:text-white">
            {progress.toFixed(0)}%
          </span>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 w-36 bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden">
                  <button
                    onClick={() => { setShowMenu(false); onEdit(goal) }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit Target
                  </button>
                  <button
                    onClick={() => { setShowMenu(false); onDelete(goal) }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus Target
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-3 leading-tight">
        {goal.title}
      </h3>

      <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden mb-3">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: goal.color || "#7c3aed" }}
        />
      </div>

      <div className="space-y-1 mb-3">
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-400">Terkumpul</span>
          <span className="font-bold text-zinc-800 dark:text-zinc-200">
            {formatCurrency(goal.currentValue)}
          </span>
        </div>
        <div className="flex justify-between text-[11px]">
          <span className="text-zinc-400">Target</span>
          <span className="font-bold text-zinc-800 dark:text-zinc-200">
            {formatCurrency(goal.targetValue)}
          </span>
        </div>
        {!isDone && (
          <div className="flex justify-between text-[11px]">
            <span className="text-zinc-400">Sisa</span>
            <span className="font-bold text-orange-600 dark:text-orange-400">
              {formatCurrency(remaining)}
            </span>
          </div>
        )}
      </div>

      {!isDone && (
        <div className="flex gap-2">
          <button
            onClick={() => onSetor(goal.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-bold rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Setor
          </button>
          <button
            onClick={() => onTarik(goal.id)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-bold rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
            Tarik
          </button>
        </div>
      )}

      {isDone && (
        <div className="w-full py-2 text-[11px] font-bold rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-center flex items-center justify-center gap-1.5">
          <PiggyBank className="w-3 h-3" />
          Tercapai!
        </div>
      )}
    </motion.div>
  )
}
