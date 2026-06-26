"use client"

import { motion } from "framer-motion"
import { Wallet, Smartphone, Landmark, BarChart3 } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface Props {
  cashFisik: number
  saldoDigital: number
  tabungan: number
  investasi: number
}

export default function FinanceOverviewCards({ cashFisik, saldoDigital, tabungan, investasi }: Props) {
  const cards = [
    { label: "Cash Fisik", value: cashFisik, icon: Wallet, color: "emerald" },
    { label: "Saldo Digital", value: saldoDigital, icon: Smartphone, color: "blue" },
    { label: "Tabungan", value: tabungan, icon: Landmark, color: "orange" },
    { label: "Investasi", value: investasi, icon: BarChart3, color: "violet" },
  ]

  return (
    <motion.div
      variants={{
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
      }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div
            key={c.label}
            className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                {c.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl bg-${c.color}-100 dark:bg-${c.color}-950/40 text-${c.color}-600 dark:text-${c.color}-400 flex items-center justify-center`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">{formatCurrency(c.value)}</p>
          </div>
        )
      })}
    </motion.div>
  )
}
