"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Wallet, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobileFinanceWorkspace() {
  const { accounts, transactions } = useApp()
  const { setActiveCategory } = useCategory()

  const netWorth = accounts.reduce((s, a) => s + (a?.balance || 0), 0)
  const recentTxns = transactions.slice(0, 5)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Header */}
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-lg font-black text-white">Finance</h1>
          <p className="text-[10px] text-zinc-500">Keuangan pribadi</p>
        </div>
      </div>

      {/* Net Worth Card */}
      <div className="mx-4 mb-4 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Total Net Worth</p>
        <h2 className="text-2xl font-black text-white mt-1">{formatCurrency(netWorth)}</h2>
        <div className="flex gap-4 mt-3 pt-3 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
            <span className="text-[10px] font-bold text-emerald-200">Income</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingDown className="w-3.5 h-3.5 text-red-300" />
            <span className="text-[10px] font-bold text-red-200">Expense</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Accounts", icon: Wallet, href: "/finance", color: "text-emerald-400 bg-emerald-500/10" },
            { label: "Reports", icon: BarChart3, href: "/laporan", color: "text-violet-400 bg-violet-500/10" },
            { label: "Stats", icon: TrendingUp, href: "/statistik", color: "text-sky-400 bg-sky-500/10" },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl p-3 border border-zinc-800",
                  item.color
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
          Recent Transactions
        </h3>
        <div className="space-y-2">
          {recentTxns.map((txn) => (
            <div
              key={txn.id}
              className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold text-zinc-300">{txn.description || "No title"}</p>
                <p className="text-[9px] text-zinc-600 mt-0.5">{txn.transactionDate}</p>
              </div>
              <span className={cn(
                "text-xs font-extrabold",
                txn.type === "INCOME" ? "text-emerald-400" : "text-red-400"
              )}>
                {txn.type === "INCOME" ? "+" : "-"}{formatCurrency(txn.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
