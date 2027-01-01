"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import type { Debt } from "@/types"

interface DebtsTabProps {
  activeDebtsList: Debt[]
  setDebtModalOpen: (open: boolean) => void
  setPayDebtModalOpen: (debt: Debt) => void
}

export default function DebtsTab({
  activeDebtsList,
  setDebtModalOpen,
  setPayDebtModalOpen
}: DebtsTabProps) {
  return (
    <motion.div
      key="debts"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Header and Add Debt */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">Hutang & Piutang</h3>
          <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">Catatan pinjaman uang sosial</p>
        </div>
        <button
          onClick={() => setDebtModalOpen(true)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Baru</span>
        </button>
      </div>

      {/* Debts list */}
      <div className="space-y-2.5">
        {activeDebtsList.length > 0 ? (
          activeDebtsList.map((debt) => (
            <div
              key={debt.id}
              onClick={() => setPayDebtModalOpen(debt)}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 cursor-pointer hover:bg-[var(--surface-secondary)] transition-colors flex justify-between items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-[8px] font-black px-1.5 py-0.25 rounded-md border uppercase tracking-wider",
                      debt.type === "DEBT"
                        ? "bg-red-950/40 text-red-400 border-red-900/30"
                        : "bg-emerald-950/40 text-emerald-400 border-emerald-900/30"
                    )}
                  >
                    {debt.type === "DEBT" ? "Hutang" : "Piutang"}
                  </span>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{debt.name}</h4>
                </div>
                {debt.dueDate && (
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-1 tabular-nums">Jatuh Tempo: {formatDate(debt.dueDate)}</p>
                )}
              </div>

              <div className="text-right shrink-0">
                <p className={cn("text-xs font-black", debt.type === "DEBT" ? "text-red-400" : "text-emerald-400")}>
                  {formatCurrency(debt.remainingAmount)}
                </p>
                <span className="text-[8px] text-[var(--text-tertiary)] font-bold block mt-0.5">Tap untuk bayar</span>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-[var(--text-tertiary)] text-xs">Belum ada hutang/piutang aktif.</div>
        )}
      </div>
    </motion.div>
  )
}
