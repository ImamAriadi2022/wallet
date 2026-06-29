"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Wallet, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function TabletFinanceWorkspace() {
  const { accounts, transactions } = useApp()
  const { setActiveCategory } = useCategory()

  const netWorth = accounts.reduce((s, a) => s + (a?.balance || 0), 0)
  const recentTxns = transactions.slice(0, 6)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      <div className="px-6 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-xl font-black text-white">Finance</h1>
          <p className="text-xs text-zinc-500">Keuangan pribadi</p>
        </div>
      </div>

      {/* Net Worth + Quick Actions Row */}
      <div className="px-6 mb-6 grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Total Net Worth</p>
          <h2 className="text-3xl font-black text-white mt-1">{formatCurrency(netWorth)}</h2>
          <div className="flex gap-6 mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-bold text-emerald-200">Income</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-300" />
              <span className="text-xs font-bold text-red-200">Expense</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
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
                className={cn("flex items-center gap-3 rounded-xl px-4 py-3 border border-zinc-800", item.color)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-600 mb-3">
          Recent Transactions
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {recentTxns.map((txn) => (
            <div
              key={txn.id}
              className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-zinc-300">{txn.description || "No title"}</p>
                <p className="text-[10px] text-zinc-600 mt-0.5">{txn.transactionDate}</p>
              </div>
              <span className={cn("text-sm font-extrabold", txn.type === "INCOME" ? "text-emerald-400" : "text-red-400")}>
                {txn.type === "INCOME" ? "+" : "-"}{formatCurrency(txn.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
