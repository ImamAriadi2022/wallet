"use client"

import { motion } from "framer-motion"
import { formatCurrency } from "@/lib/formatter"

interface Props {
  netWorth: number
  monthlyIncome: number
  formatCompact: (n: number) => string
}

export default function FinanceHero({ netWorth, monthlyIncome, formatCompact }: Props) {
  return (
    <motion.div
      variants={{
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
      }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-800 text-white p-6 md:p-8 shadow-xl shadow-violet-500/10"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
      <div className="relative z-10">
        <p className="text-sm font-semibold text-violet-200 uppercase tracking-wider">Total Net Worth</p>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">{formatCurrency(netWorth)}</h1>
        <p className="text-violet-200/80 text-sm mt-1">{formatCompact(monthlyIncome)} pemasukan bulan ini</p>
      </div>
    </motion.div>
  )
}
