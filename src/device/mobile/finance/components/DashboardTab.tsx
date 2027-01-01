"use client"

import React from "react"
import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Wallet, PiggyBank, HandCoins, Gift, PlusCircle } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface DashboardTabProps {
  netWorth: number
  monthlyIncome: number
  monthlyExpense: number
  balance: number
  tabungan: number
  activeGoalsCount: number
  totalHutang: number
  totalPiutang: number
  activeDebtsCount: number
  totalKondanganSpent: number
  weddingEventsCount: number
  setActiveTab: (tab: "dashboard" | "transactions" | "savings" | "debts" | "kondangan") => void
}

export default function DashboardTab({
  netWorth,
  monthlyIncome,
  monthlyExpense,
  balance,
  tabungan,
  activeGoalsCount,
  totalHutang,
  totalPiutang,
  activeDebtsCount,
  totalKondanganSpent,
  weddingEventsCount,
  setActiveTab,
}: DashboardTabProps) {
  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Summary Cards */}
      <div className="bg-[var(--surface)] rounded-[14px] p-5 shadow-[var(--shadow-card)] border border-[var(--border)]">
        <p className="text-[12px] font-medium text-[var(--text-secondary)]">Kekayaan Bersih</p>
        <h2 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums mt-1 leading-tight">{formatCurrency(netWorth)}</h2>
        <div className="grid grid-cols-2 gap-4 mt-4 pt-3.5 border-t border-[var(--border)]">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
              <TrendingUp className="w-3.5 h-3.5 text-[var(--success)]" strokeWidth={1.75} />
              <span>Pemasukan</span>
            </div>
            <p className="text-[13px] font-semibold text-[var(--success)] tabular-nums mt-0.5">{formatCurrency(monthlyIncome)}</p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
              <TrendingDown className="w-3.5 h-3.5 text-[var(--danger)]" strokeWidth={1.75} />
              <span>Pengeluaran</span>
            </div>
            <p className="text-[13px] font-semibold text-[var(--danger)] tabular-nums mt-0.5">{formatCurrency(monthlyExpense)}</p>
          </div>
        </div>
      </div>

      {/* Merged Balance Card (Physical + Digital Balance) */}
      <button
        onClick={() => setActiveTab("transactions")}
        className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/10">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Balance (Cash + Saldo)</h3>
            <p className="text-lg font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(balance)}</p>
          </div>
        </div>
        <PlusCircle className="w-5 h-5 text-[var(--text-tertiary)]" />
      </button>

      {/* Tabungan Summary */}
      <button
        onClick={() => setActiveTab("savings")}
        className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/10">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Tabungan & Goals</h3>
            <p className="text-lg font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(tabungan)}</p>
          </div>
        </div>
        <div className="text-[10px] text-[var(--text-tertiary)] font-bold bg-[var(--surface-secondary)] px-2 py-0.5 rounded-full border border-[var(--border)] uppercase">
          {activeGoalsCount} Target
        </div>
      </button>

      {/* Hutang Piutang Summary */}
      <button
        onClick={() => setActiveTab("debts")}
        className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/10">
            <HandCoins className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Hutang & Piutang</h3>
            <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">
              Hutang: <span className="text-red-400 font-black">{formatCurrency(totalHutang)}</span> · Piutang: <span className="text-emerald-400 font-black">{formatCurrency(totalPiutang)}</span>
            </p>
          </div>
        </div>
        <div className="text-[10px] text-[var(--text-tertiary)] font-bold bg-[var(--surface-secondary)] px-2 py-0.5 rounded-full border border-[var(--border)] uppercase">
          {activeDebtsCount} Pinjaman
        </div>
      </button>

      {/* Amplop Kondangan Summary */}
      <button
        onClick={() => setActiveTab("kondangan")}
        className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center border border-pink-500/10">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Amplop Kondangan</h3>
            <p className="text-lg font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(totalKondanganSpent)}</p>
          </div>
        </div>
        <div className="text-[10px] text-[var(--text-tertiary)] font-bold bg-[var(--surface-secondary)] px-2 py-0.5 rounded-full border border-[var(--border)] uppercase">
          {weddingEventsCount} Acara
        </div>
      </button>
    </motion.div>
  )
}
