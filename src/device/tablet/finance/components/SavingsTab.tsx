"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, PiggyBank } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Goal } from "@/types"

interface SavingsTabProps {
  activeGoals: Goal[]
  setProgressModalOpen: (goal: Goal) => void
  goalForm: {
    title: string
    targetValue: string
    dueDate: string
  }
  setGoalForm: React.Dispatch<React.SetStateAction<{
    title: string
    targetValue: string
    dueDate: string
  }>>
  handleSaveGoal: (e: React.FormEvent) => Promise<void>
}

export default function SavingsTab({
  activeGoals,
  setProgressModalOpen,
  goalForm,
  setGoalForm,
  handleSaveGoal
}: SavingsTabProps) {
  return (
    <motion.div
      key="savings"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-3 gap-6"
    >
      {/* Goals list */}
      <div className="col-span-2 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-secondary)]">Target Tabungan Aktif</h3>
        <div className="grid grid-cols-2 gap-4">
          {activeGoals.length > 0 ? (
            activeGoals.map((goal) => {
              const progress = goal.targetValue > 0 ? Math.min((goal.currentValue / goal.targetValue) * 100, 100) : 0
              return (
                <div
                  key={goal.id}
                  onClick={() => setProgressModalOpen(goal)}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">{goal.title}</h4>
                      <p className="text-[10px] text-[var(--text-tertiary)] mt-1">Tempo: {goal.targetDate || "Tidak ada"}</p>
                    </div>
                    <span className="text-[10px] font-black px-2.5 py-0.5 bg-violet-950/40 text-violet-400 border border-violet-900/30 rounded-full">
                      Simpan
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-black text-[var(--text-secondary)] mb-1">
                      <span>{formatCurrency(goal.currentValue)} / {formatCurrency(goal.targetValue)}</span>
                      <span>{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-[var(--surface-secondary)] rounded-full h-2.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="bg-[var(--accent)] h-2 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="col-span-2 text-center py-12 text-[var(--text-tertiary)] text-sm">Belum ada target tabungan aktif.</div>
          )}
        </div>
      </div>

      {/* Add Goal Form (Inline for Tablet!) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 h-fit">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 mb-4">
          <PiggyBank className="w-4 h-4 text-violet-400" />
          Target Tabungan Baru
        </h3>
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nama Impian</label>
            <input
              type="text"
              value={goalForm.title}
              onChange={(e) => setGoalForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Cth: Liburan Akhir Tahun"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Target Nominal (Rp)</label>
            <input
              type="number"
              value={goalForm.targetValue}
              onChange={(e) => setGoalForm(prev => ({ ...prev, targetValue: e.target.value }))}
              placeholder="0"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Jatuh Tempo</label>
            <input
              type="date"
              value={goalForm.dueDate}
              onChange={(e) => setGoalForm(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Simpan Target
          </button>
        </form>
      </div>
    </motion.div>
  )
}
