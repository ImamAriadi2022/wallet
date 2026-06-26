"use client"

import { Bitcoin } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"

interface Props {
  totalValue: number
  totalPL: number
}

export default function FinancePortfolioSummary({ totalValue, totalPL }: Props) {
  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
      <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
        <Bitcoin className="w-4 h-4 text-amber-500" />
        Ringkasan Portfolio Investasi
      </h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">Total Nilai Investasi</span>
          <span className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(totalValue)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">Total Profit/Loss</span>
          <span className={`text-sm font-bold ${totalPL >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {totalPL >= 0 ? "+" : ""}
            {formatCurrency(totalPL)}
          </span>
        </div>
      </div>
    </div>
  )
}
