"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency } from "@/lib/formatter"
import { BarChart3, Bitcoin, TrendingUp, Sparkles, ArrowUpRight, ArrowDownRight, ArrowRight } from "lucide-react"
import Link from "next/link"

const InvestasiView = () => {
  const { holdings } = useApp()

  const cryptoTotal = holdings
    .filter(h => h.assetType === "CRYPTO")
    .reduce((sum, h) => sum + h.quantity * h.currentPrice, 0)

  const stockTotal = holdings
    .filter(h => h.assetType === "US_STOCK")
    .reduce((sum, h) => sum + h.quantity * h.currentPrice, 0)

  const goldTotal = holdings
    .filter(h => h.assetType === "GOLD")
    .reduce((sum, h) => sum + h.quantity * h.currentPrice, 0)

  const totalValue = cryptoTotal + stockTotal + goldTotal
  const totalCost = holdings.reduce((sum, h) => sum + h.quantity * h.averageBuyPrice, 0)
  const totalPL = totalValue - totalCost

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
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
      <motion.div variants={itemVariants}>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-violet-500" />
          Investasi
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
          Kelola portfolio investasi crypto, saham US, dan emas
        </p>
      </motion.div>

      {/* TOTAL VALUE HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-800 text-white p-6 md:p-8 shadow-xl shadow-violet-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-violet-200 uppercase tracking-wider">
            Total Nilai Investasi
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalValue)}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            {totalPL >= 0 ? (
              <ArrowUpRight className="w-4 h-4 text-emerald-300" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-red-300" />
            )}
            <span className={`text-sm font-bold ${totalPL >= 0 ? "text-emerald-300" : "text-red-300"}`}>
              {totalPL >= 0 ? "+" : ""}{formatCurrency(totalPL)}
            </span>
            <span className="text-violet-200/60 text-xs">Total Profit / Loss</span>
          </div>
        </div>
      </motion.div>

      {/* NAVIGATION CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/investasi/crypto">
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-orange-300 dark:hover:border-orange-700 transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <Bitcoin className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-300 dark:text-zinc-600 group-hover:text-orange-500 transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">Crypto</h3>
            <p className="text-xs text-zinc-400 mb-3">Bitcoin, Ethereum, Solana, dan lainnya</p>
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">Total Nilai</span>
              <span className="text-sm font-extrabold text-zinc-900 dark:text-white">{formatCurrency(cryptoTotal)}</span>
            </div>
          </div>
        </Link>

        <Link href="/investasi/saham-us">
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-blue-300 dark:hover:border-blue-700 transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-300 dark:text-zinc-600 group-hover:text-blue-500 transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">Saham US</h3>
            <p className="text-xs text-zinc-400 mb-3">Apple, NVIDIA, Microsoft, Amazon, dan lainnya</p>
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">Total Nilai</span>
              <span className="text-sm font-extrabold text-zinc-900 dark:text-white">{formatCurrency(stockTotal)}</span>
            </div>
          </div>
        </Link>

        <Link href="/investasi/emas">
          <div className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-amber-300 dark:hover:border-amber-700 transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-300 dark:text-zinc-600 group-hover:text-amber-500 transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">Emas</h3>
            <p className="text-xs text-zinc-400 mb-3">Investasi emas (XAU) harga live</p>
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/60">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">Total Nilai</span>
              <span className="text-sm font-extrabold text-zinc-900 dark:text-white">{formatCurrency(goldTotal)}</span>
            </div>
          </div>
        </Link>
      </motion.div>

      {/* ALLOCATION OVERVIEW */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4">
          Alokasi Portfolio
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Crypto</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400">
                {totalValue > 0 ? ((cryptoTotal / totalValue) * 100).toFixed(1) : 0}%
              </span>
              <span className="text-xs font-bold text-zinc-900 dark:text-white">{formatCurrency(cryptoTotal)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Saham US</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400">
                {totalValue > 0 ? ((stockTotal / totalValue) * 100).toFixed(1) : 0}%
              </span>
              <span className="text-xs font-bold text-zinc-900 dark:text-white">{formatCurrency(stockTotal)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Emas</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400">
                {totalValue > 0 ? ((goldTotal / totalValue) * 100).toFixed(1) : 0}%
              </span>
              <span className="text-xs font-bold text-zinc-900 dark:text-white">{formatCurrency(goldTotal)}</span>
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden flex">
            {totalValue > 0 && (
              <>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(cryptoTotal / totalValue) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-orange-500"
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stockTotal / totalValue) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-blue-500"
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(goldTotal / totalValue) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-amber-500"
                />
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default InvestasiView
