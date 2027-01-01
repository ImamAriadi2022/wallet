"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, Wallet } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import type { Transaction } from "@/types"

interface TransactionsTabProps {
  filteredTxns: Transaction[]
  txnFilter: "ALL" | "INCOME" | "EXPENSE"
  setTxnFilter: (filter: "ALL" | "INCOME" | "EXPENSE") => void
  setTxnModalOpen: (open: boolean) => void
}

export default function TransactionsTab({
  filteredTxns,
  txnFilter,
  setTxnFilter,
  setTxnModalOpen
}: TransactionsTabProps) {
  return (
    <motion.div
      key="transactions"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Header and Add Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-zinc-900 rounded-xl p-1 border border-zinc-800/85">
          {(["ALL", "INCOME", "EXPENSE"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTxnFilter(filter)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors",
                txnFilter === filter ? "bg-zinc-800 text-white border border-zinc-700" : "text-zinc-500 hover:text-white"
              )}
            >
              {filter === "ALL" ? "Semua" : filter === "INCOME" ? "Masuk" : "Keluar"}
            </button>
          ))}
        </div>

        <button
          onClick={() => setTxnModalOpen(true)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Transactions list */}
      <div className="space-y-2">
        {filteredTxns.length > 0 ? (
          filteredTxns.map((txn) => (
            <div
              key={txn.id}
              className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/85 rounded-2xl px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{txn.description || "Transaksi Tanpa Judul"}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[9px] text-zinc-500 font-semibold">{txn.transactionDate}</span>
                  {txn.category && (
                    <span className="text-[8px] bg-zinc-800 text-zinc-400 border border-zinc-700/50 px-1.5 py-0.25 rounded-md font-bold uppercase tracking-wider">
                      {txn.category}
                    </span>
                  )}
                </div>
              </div>
              <span
                className={cn(
                  "text-xs font-black shrink-0 ml-3",
                  txn.type === "INCOME" ? "text-emerald-400" : "text-red-400"
                )}
              >
                {txn.type === "INCOME" ? "+" : "-"}{formatCurrency(txn.amount)}
              </span>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-zinc-500 text-xs">Belum ada transaksi.</div>
        )}
      </div>
    </motion.div>
  )
}
