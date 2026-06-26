'use client'

import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/formatter'
import {
  Sparkles,
  CheckCircle2,
  Circle,
  Target,
  Gift,
  Plane,
  TrendingUp,
  HeartHandshake,
  Brain,
  Shield,
  Activity,
  ChevronRight,
} from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'

export default function WorkspaceView() {
  const {
    tasks,
    goals,
    wishlist,
    trips,
    accounts,
    transactions,
    weddingEvents,
    activities,
    updateTaskStatus,
    toggleWishlistPurchased,
    addActivityLog,
  } = useApp()

  console.log('[WORKSPACE] Page mounted', {
    tasksCount: tasks?.length,
    goalsCount: goals?.length,
    wishlistCount: wishlist?.length,
    tripsCount: trips?.length,
    accountsCount: accounts?.length,
    transactionsCount: transactions?.length,
    weddingEventsCount: weddingEvents?.length,
    activitiesCount: activities?.length,
  })

  const [currentTime, setCurrentTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  // 1. Tasks Stats
  const activeTasks = tasks.filter((t) => {
    if (!t) { console.log('[WORKSPACE] Undefined task in array'); return false }
    return t.status !== 'Done'
  })
  console.log('[WORKSPACE] Tasks processed', { total: tasks.length, active: activeTasks.length })
  const highPriorityTasks = activeTasks.filter((t) => t.priority === 'HIGH')

  // 2. Financial Stats
  console.log('[WORKSPACE] Processing accounts reduce', { accountsCount: accounts.length })
  const netWorth = accounts.reduce((s, a) => {
    if (!a) { console.log('[WORKSPACE] Undefined account in reduce', { index: s }); return s }
    return s + (typeof a.balance === 'number' ? a.balance : 0)
  }, 0)
  console.log('[WORKSPACE] Net worth calculated', { netWorth })
  const currentMonthTransactions = transactions.filter((t) => {
    if (!t || !t.date) {
      console.log('[WORKSPACE] Transaction missing date', { id: t?.id })
      return false
    }
    const parts = t.date.split('-')
    if (parts.length < 2) {
      console.log('[WORKSPACE] Invalid date format', { id: t.id, date: t.date })
      return false
    }
    const [y, m] = parts
    return Number(y) === 2026 && Number(m) === 6
  })
  console.log('[WORKSPACE] Current month transactions', { total: transactions.length, currentMonth: currentMonthTransactions.length })
  const monthlyIncome = currentMonthTransactions
    .filter((t) => t.type === 'INCOME')
    .reduce((s, t) => s + t.amount, 0)
  const monthlyExpense = currentMonthTransactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((s, t) => s + t.amount, 0)

  // 3. Social Stats
  console.log('[WORKSPACE] Wedding events', { count: weddingEvents.length })
  const totalKondanganSpent = weddingEvents.reduce((s, w) => {
    if (!w) return s
    return s + (typeof w.amount === 'number' ? w.amount : 0)
  }, 0)

  // 4. Travel Stats
  console.log('[WORKSPACE] Trips processing', { total: trips.length })
  const activeTrips = trips.filter((t) => {
    if (!t || typeof t.spent !== 'number' || typeof t.budget !== 'number') {
      console.log('[WORKSPACE] Trip missing spent/budget', { id: t?.id, name: t?.name })
      return false
    }
    return t.spent < t.budget
  })

  // 5. Goals Stats
  console.log('[WORKSPACE] Goals processing', { total: goals.length })
  const activeGoals = goals.slice(0, 3)

  // 6. Wishlist Stats
  console.log('[WORKSPACE] Wishlist processing', { total: wishlist.length })
  const pendingWishlist = wishlist.filter((w) => {
    if (!w) { console.log('[WORKSPACE] Undefined wishlist item'); return false }
    if (typeof w.isPurchased !== 'boolean') {
      console.log('[WORKSPACE] Wishlist item missing isPurchased', { id: w.id, name: w.name })
    }
    return !w.isPurchased
  }).slice(0, 3)

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
  }

  const handleTaskToggle = (taskId: string, currentStatus: string, title: string) => {
    const nextStatus = currentStatus === 'Done' ? 'Todo' : 'Done'
    updateTaskStatus(taskId, nextStatus)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: nextStatus === 'Done' ? 'Tugas Selesai' : 'Tugas Diaktifkan',
      description: `${
        nextStatus === 'Done' ? 'Menyelesaikan' : 'Membuka kembali'
      } tugas '${title}'.`,
      timestamp: new Date().toISOString(),
    })
  }

  const handleWishlistToggle = (itemId: string, name: string, isPurchased: boolean) => {
    toggleWishlistPurchased(itemId)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: isPurchased ? 'Wishlist Diaktifkan' : 'Wishlist Terbeli',
      description: `${
        isPurchased ? 'Membatalkan pembelian' : 'Membeli'
      } item '${name}' dari wishlist.`,
      timestamp: new Date().toISOString(),
    })
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* COMMAND HERO BANNER */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-950 text-white p-6 md:p-8 border border-zinc-800/80 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -ml-20 -mb-20" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-widest bg-violet-950/40 border border-violet-800/30 px-3 py-1 rounded-full w-fit">
              <Brain className="w-3.5 h-3.5" />
              <span>NEXAI Personal OS v2.0</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mt-2">
              Selamat Datang, Imam Ariadi
            </h1>
            <p className="text-zinc-400 text-sm max-w-xl">
              Hari ini adalah hari yang produktif. Anda memiliki{' '}
              <span className="text-violet-400 font-bold">
                {activeTasks.length} tugas aktif
              </span>{' '}
              dan{' '}
              <span className="text-emerald-400 font-bold">
                {highPriorityTasks.length} tugas prioritas tinggi
              </span>
              .
            </p>
          </div>

          <div className="flex flex-row md:flex-col items-end gap-2 md:text-right bg-zinc-900/60 backdrop-blur-md p-4 rounded-2xl border border-zinc-800/60 w-fit self-start md:self-center">
            <span className="text-2xl font-black text-white tracking-widest tabular-nums">
              {currentTime || '11:12:00'}
            </span>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Minggu, 21 Juni 2026
            </span>
          </div>
        </div>
      </motion.div>

      {/* MAIN TWO COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* TODAY'S TASKS */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-violet-500" />
                Tugas Hari Ini ({activeTasks.length})
              </h3>
              <Link
                href="/tasks"
                className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
              >
                <span>Kelola Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeTasks.length > 0 ? (
              <div className="space-y-2">
                {activeTasks.slice(0, 5).map((t, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Task', { index: idx, id: t?.id, title: t?.title, status: t?.status, priority: t?.priority, hasDueDate: !!t?.dueDate })
                  return (
                  <div
                    key={t.id}
                    className="flex items-start justify-between bg-zinc-50 dark:bg-zinc-900/40 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/60 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/80 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleTaskToggle(t.id, t.status, t.title)}
                        className="text-zinc-400 hover:text-violet-500 dark:hover:text-violet-400 mt-0.5 transition-colors"
                      >
                        <Circle className="w-4 h-4" />
                      </button>
                      <div>
                        <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1">
                          {t.title}
                        </p>
                        <p className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">
                          {t.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {t.priority === 'HIGH' && (
                            <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/50 dark:border-red-900/30">
                              High
                            </span>
                          )}
                          {t.priority === 'MEDIUM' && (
                            <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/30">
                              Medium
                            </span>
                          )}
                          {t.priority === 'LOW' && (
                            <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/50">
                              Low
                            </span>
                          )}
                          <span className="text-[8px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">
                            {t.dueDate}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-zinc-400">
                <CheckCircle2 className="w-8 h-8 text-zinc-300 mb-2" />
                <p className="text-xs">Hebat! Semua tugas telah diselesaikan.</p>
              </div>
            )}
          </motion.div>

          {/* ACTIVE WISHLIST */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Gift className="w-4 h-4 text-pink-500" />
                Daftar Impian Aktif ({pendingWishlist.length})
              </h3>
              <Link
                href="/wishlist"
                className="text-[10px] font-bold text-pink-600 dark:text-pink-400 hover:underline flex items-center gap-0.5"
              >
                <span>Lihat Wishlist</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingWishlist.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {pendingWishlist.map((w, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Wishlist', { index: idx, id: w?.id, name: w?.name, category: w?.category, isPurchased: w?.isPurchased, hasCurrentPrice: typeof w?.currentPrice === 'number', hasEstPrice: typeof w?.estimatedPrice === 'number' })
                  const hasDiscount = w.currentPrice < w.estimatedPrice
                  return (
                    <div
                      key={w.id}
                      className="bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/60 flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[8px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/30 px-2 py-0.5 rounded-full uppercase">
                          {w.category}
                        </span>
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-2 line-clamp-1">
                          {w.name}
                        </h4>
                        <p className="text-[10px] text-zinc-400 mt-1 line-clamp-2">
                          {w.notes || 'Tidak ada catatan.'}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-end justify-between">
                        <div>
                          <p className="text-[8px] text-zinc-400 line-through">
                            {hasDiscount && formatCurrency(w.estimatedPrice)}
                          </p>
                          <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                            {formatCurrency(w.currentPrice)}
                          </p>
                        </div>

                        <button
                          onClick={() => handleWishlistToggle(w.id, w.name, w.isPurchased)}
                          className="text-[9px] font-bold bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 border border-pink-200/50 dark:border-pink-900/30 px-2 py-1 rounded-lg hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white transition-colors"
                        >
                          Beli
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-zinc-400">
                <Gift className="w-8 h-8 text-zinc-300 mb-2" />
                <p className="text-xs">Belum ada wishlist aktif.</p>
              </div>
            )}
          </motion.div>

          {/* RECENT ACTIVITIES */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Aktivitas OS Terbaru
            </h3>

            {activities.length > 0 ? (
              <div className="space-y-3">
                {activities.slice(0, 5).map((act, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Activity', { index: idx, id: act?.id, type: act?.type, title: act?.title, hasTimestamp: !!act?.timestamp })
                  return (
                  <div key={act?.id || idx} className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 ${
                          act.type === 'FINANCE'
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                            : act.type === 'TASK'
                              ? 'bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400'
                              : act.type === 'PROJECT'
                                ? 'bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400'
                                : act.type === 'SOCIAL'
                                  ? 'bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400'
                                  : 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {act.type === 'FINANCE' && <TrendingUp className="w-3.5 h-3.5" />}
                        {act.type === 'TASK' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {act.type === 'PROJECT' && <Shield className="w-3.5 h-3.5" />}
                        {act.type === 'SOCIAL' && <HeartHandshake className="w-3.5 h-3.5" />}
                        {act.type === 'TRAVEL' && <Plane className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {act.title}
                        </p>
                        <p className="text-[10px] text-zinc-400">{act.description}</p>
                      </div>
                    </div>

                    <span className="text-[8px] font-bold text-zinc-400 mt-1 uppercase">
                      {new Date(act.timestamp).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-zinc-400">
                <p className="text-xs">Belum ada aktivitas.</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* RIGHT COLUMN (1/3) */}
        <div className="space-y-6">
          {/* QUICK COMMAND CENTER (FINANCE & SOCIAL SUMMARY) */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm space-y-4"
          >
            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Financial & Social Command
            </h3>

            {/* Total Net Worth */}
            <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-4 rounded-xl text-white shadow-sm">
              <p className="text-[10px] uppercase font-bold tracking-wider text-violet-200">
                Total Net Worth
              </p>
              <h4 className="text-xl font-black mt-1">{formatCurrency(netWorth)}</h4>
              <div className="flex justify-between items-center text-[9px] text-violet-200 mt-3 pt-3 border-t border-white/10">
                <span>Income: {formatCurrency(monthlyIncome)}</span>
                <span>Expense: {formatCurrency(monthlyExpense)}</span>
              </div>
            </div>

            {/* Social Amplop Spent */}
            <div className="bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                  Total Amplop Sosial
                </p>
                <h4 className="text-base font-extrabold text-zinc-800 dark:text-zinc-200 mt-1">
                  {formatCurrency(totalKondanganSpent)}
                </h4>
              </div>
              <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 flex items-center justify-center shadow-inner">
                <HeartHandshake className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/finance"
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/30 p-2.5 rounded-xl hover:bg-violet-600 hover:text-white dark:hover:bg-violet-500 transition-all text-center"
              >
                Finance Dashboard
              </Link>
              <Link
                href="/kondangan"
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/30 p-2.5 rounded-xl hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 transition-all text-center"
              >
                Kondangan Log
              </Link>
            </div>
          </motion.div>

          {/* ACTIVE GOALS */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" />
                Goals OS ({goals.length})
              </h3>
              <Link
                href="/goals"
                className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeGoals.length > 0 ? (
              <div className="space-y-4">
                {activeGoals.map((g, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Goal', { index: idx, id: g?.id, name: g?.name, category: g?.category, currentAmount: g?.currentAmount, targetAmount: g?.targetAmount, hasColor: !!g?.color })
                  const isFinancial = !g.category || g.category === 'FINANCIAL'
                  const progress = isFinancial
                    ? g.targetAmount > 0
                      ? (g.currentAmount / g.targetAmount) * 100
                      : 0
                    : g.currentAmount // non-financial goals store percentage directly in currentAmount (out of 100 targetAmount)

                  return (
                    <div key={g.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <div>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                            {g.name}
                          </span>
                          <span className="text-[8px] font-bold ml-1.5 uppercase px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded">
                            {g.category || 'FINANCIAL'}
                          </span>
                        </div>
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: g.color || '#8b5cf6' }}
                        />
                      </div>
                      <p className="text-[9px] text-zinc-400">
                        {isFinancial
                          ? `${formatCurrency(g.currentAmount)} / ${formatCurrency(
                              g.targetAmount
                            )}`
                          : `${g.currentAmount}% selesai`}
                      </p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-zinc-400">
                <Target className="w-8 h-8 text-zinc-300 mb-2" />
                <p className="text-xs">Belum ada goals aktif.</p>
              </div>
            )}
          </motion.div>

          {/* UPCOMING TRAVEL */}
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Plane className="w-4 h-4 text-sky-500" />
                Travel Terdekat
              </h3>
              <Link
                href="/travel"
                className="text-[10px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-0.5"
              >
                <span>Detail</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeTrips.length > 0 ? (
              <div className="space-y-3">
                {activeTrips.slice(0, 2).map((trip, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Trip', { index: idx, id: trip?.id, name: trip?.name, destination: trip?.destination, spent: trip?.spent, budget: trip?.budget, startDate: trip?.startDate })
                  const spentPercent = trip.budget > 0 ? (trip.spent / trip.budget) * 100 : 0
                  return (
                    <div
                      key={trip.id}
                      className="p-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-100 dark:border-zinc-800/60"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                            {trip.name}
                          </h4>
                          <p className="text-[9px] text-zinc-400 mt-0.5">
                            Destinasi: {trip.destination}
                          </p>
                        </div>
                        <span className="text-[8px] font-extrabold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/30 px-1.5 py-0.5 rounded uppercase">
                          {trip.startDate}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-sky-500"
                            style={{ width: `${Math.min(spentPercent, 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] text-zinc-400">
                          <span>Spent: {formatCurrency(trip.spent)}</span>
                          <span>Budget: {formatCurrency(trip.budget)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-zinc-400">
                <Plane className="w-8 h-8 text-zinc-300 mb-2" />
                <p className="text-xs">Belum ada travel direncanakan.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
