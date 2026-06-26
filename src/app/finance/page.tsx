'use client'

import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/formatter'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Smartphone,
  Landmark,
  Bitcoin,
  Receipt,
  ChevronRight,
  PiggyBank,
} from 'lucide-react'
import Link from 'next/link'

export default function FinanceDashboard() {
  const { accounts, transactions, goals, holdings } = useApp()
  const currentYear: number = 2026
  const currentMonth: number = 6

  console.log('[FINANCE] Page mounted', {
    accountsCount: accounts?.length,
    transactionsCount: transactions?.length,
    goalsCount: goals?.length,
    holdingsCount: holdings?.length,
  })

  console.log('[FINANCE] Processing account aggregations', { totalAccounts: accounts.length })
  const netWorth = accounts.reduce((s, a) => {
    if (!a) { console.log('[FINANCE] Undefined account in netWorth reduce'); return s }
    return s + (typeof a.balance === 'number' ? a.balance : 0)
  }, 0)
  console.log('[FINANCE] Net worth calculated', { netWorth })
  const cashFisik = accounts
    .filter((a) => {
      if (!a) { console.log('[FINANCE] Undefined account in cashFisik filter'); return false }
      return a.type === 'PHYSICAL_CASH'
    })
    .reduce((s, a) => s + (a?.balance || 0), 0)
  const saldoDigital = accounts
    .filter((a) => a?.type === 'DIGITAL_BALANCE')
    .reduce((s, a) => s + (a?.balance || 0), 0)
  const tabungan = accounts
    .filter((a) => a?.type === 'DIGITAL_SAVINGS')
    .reduce((s, a) => s + (a?.balance || 0), 0)
  const investasi = accounts
    .filter((a) => a?.type === 'CRYPTO' || a?.type === 'US_STOCK')
    .reduce((s, a) => s + (a?.balance || 0), 0)

  const isCurrentMonth = (date: string) => {
    const [y, m] = date.split('-')
    return Number(y) === currentYear && Number(m) === currentMonth
  }

  const isPrevMonth = (date: string) => {
    const [y, m] = date.split('-')
    if (currentMonth === 1) return Number(y) === currentYear - 1 && Number(m) === 12
    return Number(y) === currentYear && Number(m) === currentMonth - 1
  }

  console.log('[FINANCE] Processing transactions', { total: transactions.length })
  const monthlyIncome = transactions
    .filter((t) => {
      if (!t || !t.date) { console.log('[FINANCE] Transaction missing date in monthlyIncome', { id: t?.id }); return false }
      return t.type === 'INCOME' && isCurrentMonth(t.date)
    })
    .reduce((s, t) => s + (t?.amount || 0), 0)

  const monthlyExpense = transactions
    .filter((t) => {
      if (!t || !t.date) { console.log('[FINANCE] Transaction missing date in monthlyExpense', { id: t?.id }); return false }
      return t.type === 'EXPENSE' && isCurrentMonth(t.date)
    })
    .reduce((s, t) => s + (t?.amount || 0), 0)

  const monthlyIncomePrev = transactions
    .filter((t) => {
      if (!t || !t.date) return false
      return t.type === 'INCOME' && isPrevMonth(t.date)
    })
    .reduce((s, t) => s + (t?.amount || 0), 0)

  const monthlyExpensePrev = transactions
    .filter((t) => {
      if (!t || !t.date) return false
      return t.type === 'EXPENSE' && isPrevMonth(t.date)
    })
    .reduce((s, t) => s + (t?.amount || 0), 0)

  const incomeChange =
    monthlyIncomePrev > 0
      ? ((monthlyIncome - monthlyIncomePrev) / monthlyIncomePrev) * 100
      : 0

  const expenseChange =
    monthlyExpensePrev > 0
      ? ((monthlyExpense - monthlyExpensePrev) / monthlyExpensePrev) * 100
      : 0

  // Filter only financial goals for the finance dashboard
  console.log('[FINANCE] Processing goals for dashboard', { total: goals.length })
  const sortedGoals = goals
    .filter(g => {
      if (!g) { console.log('[FINANCE] Undefined goal in filter'); return false }
      return !g.category || g.category === 'FINANCIAL'
    })
    .map((g) => {
      if (typeof g.targetAmount !== 'number') {
        console.log('[FINANCE] Goal missing targetAmount', { id: g.id, name: g.name })
      }
      return {
        ...g,
        progress: g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0,
      }
    })
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 3)

  console.log('[FINANCE] Sorting recent transactions', { count: transactions.length })
  const recentTransactions = [...transactions]
    .sort((a, b) => {
      if (!a?.date || !b?.date) return 0
      return b.date.localeCompare(a.date)
    })
    .slice(0, 5)

  console.log('[FINANCE] Building account map', { count: accounts.length })
  accounts.forEach((a, idx) => {
    if (!a || !a.id) console.log('[FINANCE] Account missing id', { index: idx, account: a })
  })
  const accountMap = new Map(accounts.map((a): [string, typeof a] => [a.id, a]))

  console.log('[FINANCE] Processing holdings', { count: holdings.length })
  const totalInvestmentValue = holdings.reduce(
    (s, h) => {
      if (!h) { console.log('[FINANCE] Undefined holding in reduce'); return s }
      return s + (typeof h.quantity === 'number' && typeof h.currentPrice === 'number' ? h.quantity * h.currentPrice : 0)
    },
    0
  )

  const totalInvestmentPL = holdings.reduce(
    (s, h) => {
      if (!h) return s
      return s + (typeof h.currentPrice === 'number' && typeof h.averageBuyPrice === 'number' && typeof h.quantity === 'number' ? (h.currentPrice - h.averageBuyPrice) * h.quantity : 0)
    },
    0
  )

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

  const formatCompactCurrency = (value: number) => {
    const abs = Math.abs(value)
    const prefix = value < 0 ? '-' : ''
    if (abs >= 1000000) return `${prefix}Rp${(abs / 1000000).toFixed(1)}jt`
    if (abs >= 1000) return `${prefix}Rp${(abs / 1000).toFixed(0)}rb`
    return formatCurrency(value)
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Finance Dashboard
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Ringkasan keuangan pribadimu bulan Juni 2026
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Update</span>
        </div>
      </motion.div>

      {/* NET WORTH HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-indigo-800 text-white p-6 md:p-8 shadow-xl shadow-violet-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-violet-200 uppercase tracking-wider">
            Total Net Worth
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(netWorth)}
          </h1>
          <p className="text-violet-200/80 text-sm mt-1">
            {formatCompactCurrency(monthlyIncome)} pemasukan bulan ini
          </p>
        </div>
      </motion.div>

      {/* FINANCIAL OVERVIEW CARDS */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Cash Fisik
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(cashFisik)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Saldo Digital
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(saldoDigital)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Tabungan
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(tabungan)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Investasi
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(investasi)}
          </p>
        </div>
      </motion.div>

      {/* MONTHLY INCOME & EXPENSE + GOALS + RECENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: INCOME & EXPENSE */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                  Pemasukan Bulan Ini
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(monthlyIncome)}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {incomeChange >= 0 ? (
                  <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-red-500" />
                )}
                <span
                  className={`text-[10px] font-bold ${
                    incomeChange >= 0 ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {incomeChange >= 0 ? '+' : ''}
                  {incomeChange.toFixed(1)}%
                </span>
                <span className="text-[10px] text-zinc-400">dari bulan lalu</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                  Pengeluaran Bulan Ini
                </span>
                <TrendingDown className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-2xl font-extrabold text-red-600 dark:text-red-400">
                {formatCurrency(monthlyExpense)}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {expenseChange <= 0 ? (
                  <ArrowDownRight className="w-3 h-3 text-emerald-500" />
                ) : (
                  <ArrowUpRight className="w-3 h-3 text-red-500" />
                )}
                <span
                  className={`text-[10px] font-bold ${
                    expenseChange <= 0 ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {expenseChange >= 0 ? '+' : ''}
                  {expenseChange.toFixed(1)}%
                </span>
                <span className="text-[10px] text-zinc-400">dari bulan lalu</span>
              </div>
            </div>
          </div>

          {/* PORTFOLIO SUMMARY */}
          {holdings.length > 0 && (
            <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
                <Bitcoin className="w-4 h-4 text-amber-500" />
                Ringkasan Portfolio Investasi
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Total Nilai Investasi</span>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    {formatCurrency(totalInvestmentValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Total Profit/Loss</span>
                  <span
                    className={`text-sm font-bold ${
                      totalInvestmentPL >= 0
                        ? 'text-emerald-500'
                        : 'text-red-500'
                    }`}
                  >
                    {totalInvestmentPL >= 0 ? '+' : ''}
                    {formatCurrency(totalInvestmentPL)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* RIGHT COLUMN: GOALS + RECENT */}
        <motion.div variants={itemVariants} className="space-y-6">
          {/* FINANCIAL GOALS PROGRESS */}
          <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" />
                Financial Goals
              </h3>
              <Link
                href="/goals"
                className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            {sortedGoals.length > 0 ? (
              <div className="space-y-4">
                {sortedGoals.map((g, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] FinanceGoal', { index: idx, id: g?.id, name: g?.name, progress: g?.progress, currentAmount: g?.currentAmount, targetAmount: g?.targetAmount, hasColor: !!g?.color })
                  const progress = Math.min(g?.progress ?? 0, 100)
                  return (
                    <div key={g.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          {g.name}
                        </span>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: g.color || '#7c3aed' }}
                        />
                      </div>
                      <p className="text-[10px] text-zinc-400">
                        {formatCurrency(g.currentAmount)} /{' '}
                        {formatCurrency(g.targetAmount)}
                      </p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
                <PiggyBank className="w-8 h-8" />
                <p className="text-xs">Belum ada goals</p>
              </div>
            )}
          </div>

          {/* RECENT ACTIVITIES */}
          <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-zinc-500" />
              Aktivitas Terbaru
            </h3>
            {recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((t, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] RecentTransaction', { index: idx, id: t?.id, accountId: t?.accountId, type: t?.type, amount: t?.amount, category: t?.category, title: t?.title, hasNotes: t?.notes != null })
                  const accountName = accountMap.get(t?.accountId || '')?.name || '—'
                  return (
                    <div key={t.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            t.type === 'INCOME'
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                              : t.type === 'EXPENSE'
                                ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                                : 'bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          {t.type === 'INCOME' ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            {t.title}
                          </p>
                          <p className="text-[10px] text-zinc-400">{accountName}</p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold ${
                          t.type === 'INCOME'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {t.type === 'INCOME' ? '+' : '-'}
                        {formatCurrency(t.amount)}
                      </span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
                <Receipt className="w-8 h-8" />
                <p className="text-xs">Belum ada transaksi</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* ACCOUNTS OVERVIEW */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
      >
        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4">
          Semua Akun
        </h3>
            {accounts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Finance accounts', { count: accounts.length }); return null })()}
            {accounts.map((a, idx) => {
              if (typeof console !== 'undefined') console.log('[RENDER] Account', { index: idx, id: a?.id, name: a?.name, type: a?.type, balance: a?.balance, hasColor: !!a?.color, hasInstitution: !!a?.institution })
              return (
              <div
                key={a?.id || idx}
                className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-4 py-3 border border-zinc-100 dark:border-zinc-800/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: a?.color || '#7c3aed' }}
                  >
                    {a?.name ? a.name.charAt(0) : '?'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                      {a?.name || '—'}
                    </p>
                    <p className="text-[9px] text-zinc-400">
                      {a?.institution || '—'}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(a?.balance || 0)}
                </span>
              </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
            <Wallet className="w-8 h-8" />
            <p className="text-xs">Belum ada akun</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
