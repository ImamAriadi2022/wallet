"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, Wallet } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import type { Transaction, Account } from "@/types"

interface TransactionsTabProps {
  filteredTxns: Transaction[]
  txnFilter: "ALL" | "INCOME" | "EXPENSE"
  setTxnFilter: (filter: "ALL" | "INCOME" | "EXPENSE") => void
  txnForm: {
    description: string
    amount: string
    type: string
    accountId: string
    transactionDate: string
    notes: string
  }
  setTxnForm: React.Dispatch<React.SetStateAction<{
    description: string
    amount: string
    type: string
    accountId: string
    transactionDate: string
    notes: string
  }>>
  handleSaveTransaction: (e: React.FormEvent) => Promise<void>
  paymentAccounts: Account[]
}

export default function TransactionsTab({
  filteredTxns,
  txnFilter,
  setTxnFilter,
  txnForm,
  setTxnForm,
  handleSaveTransaction,
  paymentAccounts
}: TransactionsTabProps) {
  return (
    <motion.div
      key="transactions"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-3 gap-6"
    >
      {/* Transactions List */}
      <div className="col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-secondary)]">Mutasi Rekening</h3>
          <div className="flex items-center gap-1 bg-[var(--surface)] rounded-xl p-1 border border-[var(--border)]">
            {(["ALL", "INCOME", "EXPENSE"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setTxnFilter(filter)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors",
                  txnFilter === filter ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                )}
              >
                {filter === "ALL" ? "Semua" : filter === "INCOME" ? "Pemasukan" : "Pengeluaran"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredTxns.length > 0 ? (
            filteredTxns.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-5 py-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{txn.description || "Transaksi"}</p>
                  <div className="flex items-center gap-2.5 mt-1">
                    <span className="text-[10px] text-[var(--text-tertiary)] font-semibold">{txn.transactionDate}</span>
                    {txn.category && (
                      <span className="text-[9px] bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border)] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        {txn.category}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={cn(
                    "text-sm font-black shrink-0 ml-3",
                    txn.type === "INCOME" ? "text-emerald-400" : "text-red-400"
                  )}
                >
                  {txn.type === "INCOME" ? "+" : "-"}{formatCurrency(txn.amount)}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-[var(--text-tertiary)] text-sm">Belum ada transaksi.</div>
          )}
        </div>
      </div>

      {/* Add Transaction Form (Inline for Tablet!) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 h-fit">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 mb-4">
          <Wallet className="w-4 h-4 text-violet-400" />
          Tambah Transaksi
        </h3>
        <form onSubmit={handleSaveTransaction} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tipe</label>
            <div className="grid grid-cols-2 gap-2">
              {(["EXPENSE", "INCOME"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTxnForm(prev => ({ ...prev, type: t }))}
                  className={cn(
                    "py-2 rounded-xl text-xs font-bold border transition-colors",
                    txnForm.type === t
                      ? t === "EXPENSE"
                        ? "bg-red-950/40 border-red-800 text-red-400"
                        : "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                      : "bg-[var(--background)] border-zinc-855 text-[var(--text-secondary)]"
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
              placeholder="Cth: Belanja Mingguan"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nominal (Rp)</label>
            <input
              type="number"
              value={txnForm.amount}
              onChange={(e) => setTxnForm(prev => ({ ...prev, amount: e.target.value }))}
              placeholder="0"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Akun</label>
              <select
                value={txnForm.accountId}
                onChange={(e) => setTxnForm(prev => ({ ...prev, accountId: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              >
                {paymentAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tanggal</label>
              <input
                type="date"
                value={txnForm.transactionDate}
                onChange={(e) => setTxnForm(prev => ({ ...prev, transactionDate: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Simpan Transaksi
          </button>
        </form>
      </div>
    </motion.div>
  )
}
