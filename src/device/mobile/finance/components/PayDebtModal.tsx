"use client"

import React from "react"
import { motion } from "framer-motion"
import { HandCoins, X, Plus } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Debt } from "@/types"

interface PayDebtModalProps {
  debt: Debt | null
  onClose: () => void
  handlePayDebt: (e: React.FormEvent) => Promise<void>
  payDebtForm: {
    amount: string
  }
  setPayDebtForm: React.Dispatch<React.SetStateAction<{
    amount: string
  }>>
}

export default function PayDebtModal({
  debt,
  onClose,
  handlePayDebt,
  payDebtForm,
  setPayDebtForm
}: PayDebtModalProps) {
  if (!debt) return null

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
            <HandCoins className="w-4 h-4 text-violet-400" />
            Bayar/Cicil {debt.type === "DEBT" ? "Hutang" : "Piutang"}: {debt.name}
          </h3>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePayDebt} className="p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-[var(--text-tertiary)] font-bold uppercase tracking-wider">
              <span>Sisa tagihan:</span>
              <span className="text-[var(--text-primary)]">{formatCurrency(debt.remainingAmount)}</span>
            </div>
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)] mt-2 block">Nominal Pembayaran (Rp)</label>
            <input
              type="number"
              value={payDebtForm.amount}
              onChange={(e) => setPayDebtForm({ amount: e.target.value })}
              placeholder="0"
              min="1"
              max={debt.remainingAmount}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 mt-2"
          >
            <Plus className="w-4 h-4" />
            Proses Pembayaran
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
