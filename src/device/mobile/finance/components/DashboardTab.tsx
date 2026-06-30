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
      <div className="bg-gradient-to-br from-violet-600 to-violet-800 rounded-2xl p-5 shadow-lg border border-violet-500/20">
        <p className="text-[10px] font-black uppercase tracking-wider text-violet-200">Kekayaan Bersih</p>
        <h2 className="text-2xl font-black text-white mt-1">{formatCurrency(netWorth)}</h2>
        <div className="flex gap-4 mt-3 pt-3 border-t border-white/10 text-[10px] text-violet-200">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
            <span>Pemasukan: {formatCurrency(monthlyIncome)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-red-300" />
            <span>Pengeluaran: {formatCurrency(monthlyExpense)}</span>
          </div>
        </div>
      </div>

      {/* Merged Balance Card (Physical + Digital Balance) */}
      <button
        onClick={() => setActiveTab("transactions")}
        className="w-full text-left bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/10">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-wider">Balance (Cash + Saldo)</h3>
            <p className="text-lg font-black text-white mt-0.5">{formatCurrency(balance)}</p>
          </div>
        </div>
        <PlusCircle className="w-5 h-5 text-zinc-600" />
      </button>

      {/* Tabungan Summary */}
      <button
        onClick={() => setActiveTab("savings")}
        className="w-full text-left bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center border border-violet-500/10">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-wider">Tabungan & Goals</h3>
            <p className="text-lg font-black text-white mt-0.5">{formatCurrency(tabungan)}</p>
          </div>
        </div>
        <div className="text-[10px] text-zinc-500 font-bold bg-zinc-850 px-2 py-0.5 rounded-full border border-zinc-800 uppercase">
          {activeGoalsCount} Target
        </div>
      </button>

      {/* Hutang Piutang Summary */}
      <button
        onClick={() => setActiveTab("debts")}
        className="w-full text-left bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/10">
            <HandCoins className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-wider">Hutang & Piutang</h3>
            <p className="text-sm font-semibold text-zinc-300 mt-1">
              Hutang: <span className="text-red-400 font-black">{formatCurrency(totalHutang)}</span> · Piutang: <span className="text-emerald-400 font-black">{formatCurrency(totalPiutang)}</span>
            </p>
          </div>
        </div>
        <div className="text-[10px] text-zinc-500 font-bold bg-zinc-850 px-2 py-0.5 rounded-full border border-zinc-800 uppercase">
          {activeDebtsCount} Pinjaman
        </div>
      </button>

      {/* Amplop Kondangan Summary */}
      <button
        onClick={() => setActiveTab("kondangan")}
        className="w-full text-left bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4.5 transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center border border-pink-500/10">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-wider">Amplop Kondangan</h3>
            <p className="text-lg font-black text-white mt-0.5">{formatCurrency(totalKondanganSpent)}</p>
          </div>
        </div>
        <div className="text-[10px] text-zinc-500 font-bold bg-zinc-850 px-2 py-0.5 rounded-full border border-zinc-800 uppercase">
          {weddingEventsCount} Acara
        </div>
      </button>
    </motion.div>
  )
}
