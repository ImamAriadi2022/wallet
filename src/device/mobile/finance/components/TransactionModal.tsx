"use client"

import React from "react"
import { motion } from "framer-motion"
import { Wallet, X, Plus } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import type { Account } from "@/types"

interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  handleSaveTransaction: (e: React.FormEvent) => Promise<void>
  txnForm: {
    type: string
    description: string
    amount: string
    accountId: string
    transactionDate: string
    notes: string
  }
  setTxnForm: React.Dispatch<React.SetStateAction<{
    type: string
    description: string
    amount: string
    accountId: string
    transactionDate: string
    notes: string
  }>>
  paymentAccounts: Account[]
}

export default function TransactionModal({
  isOpen,
  onClose,
  handleSaveTransaction,
  txnForm,
  setTxnForm,
  paymentAccounts
}: TransactionModalProps) {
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
            <Wallet className="w-4 h-4 text-violet-400" />
            Tambah Transaksi
          </h3>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveTransaction} className="p-5 space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tipe Transaksi</label>
            <div className="grid grid-cols-2 gap-2">
              {(["EXPENSE", "INCOME"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTxnForm(prev => ({ ...prev, type: t }))}
                  className={cn(
                    "py-2.5 rounded-xl text-xs font-bold border transition-colors",
                    txnForm.type === t
                      ? t === "EXPENSE"
                        ? "bg-red-950/40 border-red-800 text-red-400"
                        : "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                      : "bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {t === "EXPENSE" ? "Pengeluaran" : "Pemasukan"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Deskripsi / Nama</label>
            <input
              type="text"
              value={txnForm.description}
              onChange={(e) => setTxnForm(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Cth: Beli Kopi, Gaji Bulanan"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nominal (Rp)</label>
              <input
                type="number"
                value={txnForm.amount}
                onChange={(e) => setTxnForm(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0"
                min="1"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Akun</label>
              <select
                value={txnForm.accountId}
                onChange={(e) => setTxnForm(prev => ({ ...prev, accountId: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500 appearance-none"
                required
              >
                {paymentAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tanggal</label>
            <input
              type="date"
              value={txnForm.transactionDate}
              onChange={(e) => setTxnForm(prev => ({ ...prev, transactionDate: e.target.value }))}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 mt-2"
          >
            <Plus className="w-4 h-4" />
            Simpan Transaksi
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
