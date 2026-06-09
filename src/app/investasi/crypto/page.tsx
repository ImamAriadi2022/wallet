"use client"

import { motion } from "framer-motion"
import { cryptoHoldings, getCryptoTotalValue, getCryptoTotalCost } from "@/data/investments"
import { formatCurrency } from "@/lib/formatter"
import { TrendingUp, ArrowUpRight, ArrowDownRight, ChevronRight } from "lucide-react"
import Link from "next/link"

const cryptoBadge: Record<string, { bg: string; text: string }> = {
  BTC: { bg: "bg-orange-100 dark:bg-orange-950/40", text: "text-orange-600 dark:text-orange-400" },
  ETH: { bg: "bg-blue-100 dark:bg-blue-950/40", text: "text-blue-600 dark:text-blue-400" },
  SOL: { bg: "bg-green-100 dark:bg-green-950/40", text: "text-green-600 dark:text-green-400" },
  BNB: { bg: "bg-yellow-100 dark:bg-yellow-950/40", text: "text-yellow-600 dark:text-yellow-400" },
}

const CryptoPage = () => {
  const totalValue = getCryptoTotalValue()
  const totalCost = getCryptoTotalCost()
  const totalPL = totalValue - totalCost
  const totalPLPercent = totalCost > 0 ? (totalPL / totalCost) * 100 : 0

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Crypto
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Portfolio cryptocurrency
          </p>
        </div>
        <Link
          href="/investasi"
          className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
        >
          <span>Kembali ke Investasi</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </motion.div>

      {/* SUMMARY CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Portfolio Crypto
          </span>
          <p className="text-3xl font-black text-zinc-900 dark:text-white mt-1">
            {formatCurrency(totalValue)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold text-zinc-400">{cryptoHoldings.length} aset</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Profit / Loss
          </span>
          <p className={`text-3xl font-black mt-1 ${totalPL >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
            {totalPL >= 0 ? "+" : ""}{formatCurrency(totalPL)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {totalPL >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />
            )}
            <span className={`text-[10px] font-bold ${totalPL >= 0 ? "text-emerald-500" : "text-red-500"}`}>
              {totalPL >= 0 ? "+" : ""}{totalPLPercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* HOLDINGS LIST */}
      <motion.div variants={itemVariants} className="space-y-3">
        {cryptoHoldings.map((holding) => {
          const badge = cryptoBadge[holding.symbol] || { bg: "bg-zinc-100 dark:bg-zinc-900", text: "text-zinc-600 dark:text-zinc-400" }
          const totalHoldingValue = holding.quantity * holding.currentPrice
          const holdingPL = (holding.currentPrice - holding.averageBuyPrice) * holding.quantity
          const holdingPLPercent = holding.averageBuyPrice > 0
            ? ((holding.currentPrice - holding.averageBuyPrice) / holding.averageBuyPrice) * 100
            : 0
          const isPositive = holding.change24h != null ? holding.change24h >= 0 : null

          return (
            <div
              key={holding.id}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${badge.bg} ${badge.text} flex items-center justify-center text-sm font-black`}>
                    {holding.symbol.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      {holding.symbol}
                    </p>
                    <p className="text-[10px] text-zinc-400">{holding.name}</p>
                  </div>
                </div>
                {isPositive != null && (
                  <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg ${
                    isPositive
                      ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                      : "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                  }`}>
                    {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{isPositive ? "+" : ""}{holding.change24h?.toFixed(1)}%</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-[10px] text-zinc-400">Quantity</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{holding.quantity}</p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Avg Buy Price</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(holding.averageBuyPrice)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Current Price</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(holding.currentPrice)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Total Value</span>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(totalHoldingValue)}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400">Profit / Loss</span>
                <span className={`text-xs font-extrabold ${holdingPL >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                  {holdingPL >= 0 ? "+" : ""}{formatCurrency(holdingPL)}
                  <span className="ml-1 text-[10px]">
                    ({holdingPL >= 0 ? "+" : ""}{holdingPLPercent.toFixed(2)}%)
                  </span>
                </span>
              </div>
            </div>
          )
        })}
      </motion.div>
    </motion.div>
  )
}

export default CryptoPage
