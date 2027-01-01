"use client"

import React from "react"
import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, Wallet, PiggyBank, HandCoins, Gift } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface DashboardTabProps {
  netWorth: number
  monthlyIncome: number
  monthlyExpense: number
  balance: number
  tabungan: number
  totalHutang: number
  totalPiutang: number
  totalKondanganSpent: number
  jumlahAcara: number
  setActiveTab: (tab: "dashboard" | "transactions" | "savings" | "debts" | "kondangan") => void
}

export default function DashboardTab({
  netWorth,
  monthlyIncome,
  monthlyExpense,
  balance,
  tabungan,
  totalHutang,
  totalPiutang,
  totalKondanganSpent,
  jumlahAcara,
  setActiveTab,
}: DashboardTabProps) {
  return (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-3 gap-6"
    >
      {/* Left Column: Net Worth Card & Overview */}
      <div className="col-span-2 space-y-6">
        <div className="bg-[var(--surface)] rounded-[14px] p-6 shadow-[var(--shadow-card)] border border-[var(--border)]">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">Kekayaan Bersih</p>
          <h2 className="text-[34px] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums mt-1 leading-tight">{formatCurrency(netWorth)}</h2>
          <div className="flex gap-8 mt-5 pt-4 border-t border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-tertiary)]">Pemasukan Bulan Ini</span>
                <span className="font-semibold text-[14px] text-[var(--success)] tabular-nums">{formatCurrency(monthlyIncome)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <TrendingDown className="w-4 h-4 text-[var(--danger)]" strokeWidth={1.75} />
              <div>
                <span className="block text-[11px] font-medium text-[var(--text-tertiary)]">Pengeluaran Bulan Ini</span>
                <span className="font-semibold text-[14px] text-[var(--danger)] tabular-nums">{formatCurrency(monthlyExpense)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-cards Row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Balance Card */}
          <button
            onClick={() => setActiveTab("transactions")}
            className="text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-5 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/10">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Balance (Cash + Saldo)</h3>
                <p className="text-xl font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(balance)}</p>
              </div>
            </div>
          </button>

          {/* Tabungan Card */}
          <button
            onClick={() => setActiveTab("savings")}
            className="text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-5 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/10">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Tabungan & Goals</h3>
                <p className="text-xl font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(tabungan)}</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Right Column: Mini Stats and Quick Navs */}
      <div className="space-y-4">
        {/* Hutang Card */}
        <button
          onClick={() => setActiveTab("debts")}
          className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-5 transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/10">
              <HandCoins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Hutang & Piutang</h3>
              <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">
                Hutang: <span className="text-red-400 font-bold">{formatCurrency(totalHutang)}</span> <br />
                Piutang: <span className="text-emerald-400 font-bold">{formatCurrency(totalPiutang)}</span>
              </p>
            </div>
          </div>
        </button>

        {/* Kondangan Card */}
        <button
          onClick={() => setActiveTab("kondangan")}
          className="w-full text-left bg-[var(--surface)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] rounded-2xl p-5 transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-500/10 text-pink-400 flex items-center justify-center border border-pink-500/10">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-wider">Amplop Kondangan</h3>
              <p className="text-xl font-black text-[var(--text-primary)] mt-0.5">{formatCurrency(totalKondanganSpent)}</p>
              <p className="text-[10px] text-[var(--text-tertiary)] font-bold mt-1 uppercase">{jumlahAcara} Acara Sosial</p>
            </div>
          </div>
        </button>
      </div>
    </motion.div>
  )
}
