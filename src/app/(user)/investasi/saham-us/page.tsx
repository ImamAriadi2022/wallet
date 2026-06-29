"use client"

import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/formatter'
import { TrendingUp, Plus, X, ArrowUpRight, ArrowDownRight, ChevronRight, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { getStockQuote } from '@/lib/api/stock'

const STOCK_SYMBOLS = ['AAPL', 'NVDA', 'MSFT', 'AMZN']

const stockBadge: Record<string, { bg: string; text: string; ring: string }> = {
  AAPL: { bg: 'bg-zinc-100 dark:bg-zinc-900', text: 'text-zinc-700 dark:text-zinc-300', ring: 'ring-zinc-300 dark:ring-zinc-700' },
  NVDA: { bg: 'bg-emerald-100 dark:bg-emerald-950/40', text: 'text-emerald-600 dark:text-emerald-400', ring: 'ring-emerald-300 dark:ring-emerald-800' },
  MSFT: { bg: 'bg-blue-100 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400', ring: 'ring-blue-300 dark:ring-blue-800' },
  AMZN: { bg: 'bg-amber-100 dark:bg-amber-950/40', text: 'text-amber-600 dark:text-amber-400', ring: 'ring-amber-300 dark:ring-amber-800' },
}

const STOCK_NAMES: Record<string, string> = {
  AAPL: 'Apple Inc.', NVDA: 'NVIDIA Corporation', MSFT: 'Microsoft Corporation', AMZN: 'Amazon.com Inc.',
}

const SahamUsPage = () => {
  const { holdings, addHolding, accounts, addTransaction, updateAccountBalance, productConfig } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState('AAPL')
  const [qty, setQty] = useState('')
  const [buyPrice, setBuyPrice] = useState('')
  const [loading, setLoading] = useState(true)
  const [livePrices, setLivePrices] = useState<Record<string, { price: number; change: number; changePercent: number }>>({})

  const fetchPrices = useCallback(async () => {
    if (!productConfig.apiFinnhubKey) {
      setLoading(false)
      return
    }
    const newPrices: Record<string, { price: number; change: number; changePercent: number }> = {}
    for (const sym of STOCK_SYMBOLS) {
      const quote = await getStockQuote(sym, productConfig.apiFinnhubKey, productConfig.apiFinnhubEndpoint)
      if (quote) {
        newPrices[sym] = { price: quote.c, change: quote.d, changePercent: quote.dp }
      }
    }
    setLivePrices(newPrices)
    return newPrices
  }, [productConfig.apiFinnhubKey, productConfig.apiFinnhubEndpoint])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchPrices()
      setLoading(false)
    }
    load()
    const interval = setInterval(fetchPrices, 60000)
    return () => clearInterval(interval)
  }, [fetchPrices])

  const getDisplayPrice = (symbol: string, fallback: number): number => {
    return livePrices[symbol]?.price || fallback
  }

  const getLiveChange = (symbol: string): number | undefined => {
    return livePrices[symbol]?.changePercent
  }

  const uniqueHoldings = useMemo(() => {
    const map = new Map<string, (typeof holdings)[0]>()
    for (const h of holdings) {
      if (h.type === 'US_STOCK') {
        const symbol = h.notes ?? ''
        map.set(symbol, { ...h, currentPrice: getDisplayPrice(symbol, h.currentPrice) })
      }
    }
    return Array.from(map.values())
  }, [holdings, livePrices])

  const totalValue = useMemo(
    () => uniqueHoldings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0),
    [uniqueHoldings]
  )

  const totalCost = useMemo(
    () => uniqueHoldings.reduce((sum, h) => sum + h.quantity * h.averagePrice, 0),
    [uniqueHoldings]
  )

  const totalPL = totalValue - totalCost
  const totalPLPercent = totalCost > 0 ? (totalPL / totalCost) * 100 : 0

  const handleBuy = () => {
    const qtyNum = parseFloat(qty)
    const priceNum = parseFloat(buyPrice)
    if (!qtyNum || !priceNum || qtyNum <= 0 || priceNum <= 0) return

    const totalCostTxn = qtyNum * priceNum
    const txnId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
    const livePrice = getDisplayPrice(selectedAsset, priceNum)
    const liveChange = getLiveChange(selectedAsset)

    const existing = uniqueHoldings.find(h => (h.notes ?? '') === selectedAsset)

    if (existing) {
      const newQty = existing.quantity + qtyNum
      const newAvg = ((existing.quantity * existing.averagePrice) + (qtyNum * priceNum)) / newQty
      addHolding({ ...existing, quantity: newQty, averagePrice: newAvg, currentPrice: livePrice })
    } else {
      addHolding({
        id: txnId,
        userId: '',
        notes: selectedAsset,
        name: STOCK_NAMES[selectedAsset] || selectedAsset,
        type: 'US_STOCK',
        quantity: qtyNum,
        averagePrice: priceNum,
        currentPrice: livePrice,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }

    addTransaction({
      id: txnId,
      userId: '',
      accountId: 'ibkr',
      category: 'Investasi Saham',
      description: `Beli ${selectedAsset}`,
      amount: totalCostTxn,
      type: 'EXPENSE',
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    const ibkr = accounts.find(a => a.id === 'ibkr')
    if (ibkr) {
      updateAccountBalance('ibkr', ibkr.balance - totalCostTxn)
    }

    setShowModal(false)
    setQty('')
    setBuyPrice('')
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-blue-500" />
            Saham US
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Portfolio saham Amerika {!loading && productConfig.apiFinnhubKey && <span className="text-emerald-400">• Live</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setLoading(true); fetchPrices().then(() => setLoading(false)) }}
            className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            title="Refresh Harga"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            href="/investasi"
            className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
          >
            <span>Kembali ke Investasi</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Beli Saham
          </button>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Portfolio Saham
          </span>
          <p className="text-3xl font-black text-zinc-900 dark:text-white mt-1">
            {formatCurrency(totalValue)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold text-zinc-400">{uniqueHoldings.length} saham</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Profit / Loss
          </span>
          <p className={`text-3xl font-black mt-1 ${totalPL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {totalPL >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />
            )}
            <span className={`text-[10px] font-bold ${totalPL >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {totalPL >= 0 ? '+' : ''}{totalPLPercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-3">
        {loading && uniqueHoldings.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-zinc-400 mx-auto mb-3" />
            <p className="text-xs font-semibold text-zinc-400">Memuat harga terkini...</p>
          </div>
        )}
        {uniqueHoldings.map((holding) => {
          const symbol = holding.notes ?? ''
          const badge = stockBadge[symbol] || { bg: 'bg-zinc-100 dark:bg-zinc-900', text: 'text-zinc-600 dark:text-zinc-400', ring: 'ring-zinc-300 dark:ring-zinc-700' }
          const totalHoldingValue = holding.quantity * holding.currentPrice
          const holdingPL = (holding.currentPrice - holding.averagePrice) * holding.quantity
          const holdingPLPercent = holding.averagePrice > 0
            ? ((holding.currentPrice - holding.averagePrice) / holding.averagePrice) * 100
            : 0
          const liveChange = getLiveChange(symbol)
          const isPositive = liveChange != null ? liveChange >= 0 : null

          return (
            <div
              key={symbol}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${badge.bg} ${badge.text} flex items-center justify-center text-sm font-black ring-1 ${badge.ring}`}>
                    {symbol.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      {symbol}
                    </p>
                    <p className="text-[10px] text-zinc-400">{holding.name}</p>
                  </div>
                </div>
                {isPositive != null ? (
                  <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg ${
                    isPositive
                      ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                      : 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                  }`}>
                    {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{isPositive ? '+' : ''}{liveChange?.toFixed(1)}%</span>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-[10px] text-zinc-400">Quantity</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{holding.quantity}</p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Avg Buy Price</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(holding.averagePrice)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Current Price</span>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(holding.currentPrice)}
                    {livePrices[symbol] && <span className="text-[8px] text-emerald-500 ml-1">Live</span>}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400">Total Value</span>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(totalHoldingValue)}</p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400">Profit / Loss</span>
                <span className={`text-xs font-extrabold ${holdingPL >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {holdingPL >= 0 ? '+' : ''}{formatCurrency(holdingPL)}
                  <span className="ml-1 text-[10px]">
                    ({holdingPL >= 0 ? '+' : ''}{holdingPLPercent.toFixed(2)}%)
                  </span>
                </span>
              </div>
            </div>
          )
        })}
      </motion.div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="glass-card rounded-3xl p-6 w-full max-w-md shadow-2xl border border-zinc-200/50 dark:border-zinc-800/80"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-zinc-900 dark:text-white">
                    Beli Saham
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Tambah saham Amerika</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5 block">
                    Asset
                  </label>
                  <select
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                  >
                    {STOCK_SYMBOLS.map((sym) => (
                      <option key={sym} value={sym}>
                        {sym} - {STOCK_NAMES[sym]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5 block">
                    Jumlah (Qty)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    placeholder="10"
                    className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5 block">
                    Harga Beli (Rp)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    placeholder="175000000"
                    className="w-full px-4 py-3 rounded-xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleBuy}
                  disabled={!qty || !buyPrice}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-all"
                >
                  Simpan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default SahamUsPage
