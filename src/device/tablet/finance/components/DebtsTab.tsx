"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, HandCoins } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import type { Debt } from "@/types"

interface DebtsTabProps {
  activeDebtsList: Debt[]
  setPayDebtModalOpen: (debt: Debt) => void
  debtForm: {
    type: string
    amount: string
    name: string
    dueDate: string
    notes: string
  }
  setDebtForm: React.Dispatch<React.SetStateAction<{
    type: string
    amount: string
    name: string
    dueDate: string
    notes: string
  }>>
  handleSaveDebt: (e: React.FormEvent) => Promise<void>
}

export default function DebtsTab({
  activeDebtsList,
  setPayDebtModalOpen,
  debtForm,
  setDebtForm,
  handleSaveDebt
}: DebtsTabProps) {
  return (
    <motion.div
      key="debts"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-3 gap-6"
    >
      {/* Debts List */}
      <div className="col-span-2 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-secondary)]">Daftar Hutang & Piutang Aktif</h3>
        <div className="grid grid-cols-2 gap-4">
          {activeDebtsList.length > 0 ? (
            activeDebtsList.map((debt) => (
              <div
                key={debt.id}
                onClick={() => setPayDebtModalOpen(debt)}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors flex justify-between items-center"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-[9px] font-black px-2 py-0.5 rounded-md border uppercase tracking-wider",
                        debt.type === "DEBT"
                          ? "bg-red-950/40 text-red-400 border-red-900/30"
                          : "bg-emerald-950/40 text-emerald-400 border-emerald-900/30"
                      )}
                    >
                      {debt.type === "DEBT" ? "Hutang" : "Piutang"}
                    </span>
                    <h4 className="text-sm font-bold text-[var(--text-primary)]">{debt.name}</h4>
                  </div>
                  {debt.dueDate && (
                    <p className="text-[11px] text-[var(--text-tertiary)] tabular-nums">Tempo: {formatDate(debt.dueDate)}</p>
                  )}
                </div>

                <div className="text-right">
                  <p className={cn("text-sm font-black", debt.type === "DEBT" ? "text-red-400" : "text-emerald-400")}>
                    {formatCurrency(debt.remainingAmount)}
                  </p>
                  <span className="text-[9px] text-[var(--text-tertiary)] font-bold block mt-1 uppercase">Bayar/Cicil</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-12 text-[var(--text-tertiary)] text-sm">Belum ada hutang/piutang aktif.</div>
          )}
        </div>
      </div>

      {/* Add Debt Form (Inline for Tablet!) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 h-fit">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 mb-4">
          <HandCoins className="w-4 h-4 text-violet-400" />
          Catat Hutang / Piutang
        </h3>
        <form onSubmit={handleSaveDebt} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tipe</label>
            <div className="grid grid-cols-2 gap-2">
              {(["DEBT", "RECEIVABLE"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDebtForm(prev => ({ ...prev, type: t }))}
                  className={cn(
                    "py-2 rounded-xl text-xs font-bold border transition-colors",
                    debtForm.type === t
                      ? t === "DEBT"
                        ? "bg-red-950/40 border-red-800 text-red-400"
                        : "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                      : "bg-[var(--background)] border-zinc-855 text-[var(--text-secondary)]"
                  )}
                >
                  {t === "DEBT" ? "Hutang" : "Piutang"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nama Kontak / Keperluan</label>
            <input
              type="text"
              value={debtForm.name}
              onChange={(e) => setDebtForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Cth: Budi (Pinjam Uang)"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nominal (Rp)</label>
            <input
              type="number"
              value={debtForm.amount}
              onChange={(e) => setDebtForm(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="0"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Jatuh Tempo</label>
            <input
              type="date"
              value={debtForm.dueDate}
              onChange={(e) => setDebtForm(prev => ({ ...prev, dueDate: e.target.value }))}
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Simpan Catatan
          </button>
        </form>
      </div>
    </motion.div>
  )
}
