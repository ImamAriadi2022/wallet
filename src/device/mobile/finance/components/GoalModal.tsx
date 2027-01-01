"use client"

import React from "react"
import { motion } from "framer-motion"
import { PiggyBank, X, Plus } from "lucide-react"

interface GoalModalProps {
  isOpen: boolean
  onClose: () => void
  handleSaveGoal: (e: React.FormEvent) => Promise<void>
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
}

export default function GoalModal({
  isOpen,
  onClose,
  handleSaveGoal,
  goalForm,
  setGoalForm
}: GoalModalProps) {
  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[var(--border)]">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <PiggyBank className="w-4 h-4 text-violet-400" />
            Target Tabungan Baru
          </h3>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveGoal} className="p-5 space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nama Impian</label>
            <input
              type="text"
              value={goalForm.title}
              onChange={(e) => setGoalForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Cth: Beli Laptop Baru, Liburan"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Target Nominal (Rp)</label>
              <input
                type="number"
                value={goalForm.targetValue}
                onChange={(e) => setGoalForm(prev => ({ ...prev, targetValue: e.target.value }))}
                placeholder="0"
                min="1"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Jatuh Tempo</label>
              <input
                type="date"
                value={goalForm.dueDate}
                onChange={(e) => setGoalForm(prev => ({ ...prev, dueDate: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 mt-2"
          >
            <Plus className="w-4 h-4" />
            Simpan Target
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
