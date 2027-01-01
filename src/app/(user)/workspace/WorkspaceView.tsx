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
import { FEATURE_VISIBILITY } from '@/shared/constants/featureVisibility'

export default function WorkspaceView() {
  const {
    tasks,
    goals,
    trips,
    accounts,
    transactions,
    weddingEvents,
    activities,
    currentUser,
    updateTaskStatus,
    addActivityLog,
  } = useApp()

  console.log('[WORKSPACE] Page mounted', {
    tasksCount: tasks?.length,
    goalsCount: goals?.length,
    tripsCount: trips?.length,
    accountsCount: accounts?.length,
    transactionsCount: transactions?.length,
    weddingEventsCount: weddingEvents?.length,
    activitiesCount: activities?.length,
  })

  const [currentTime, setCurrentTime] = useState('')

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) return 'Selamat Pagi'
    if (hour >= 11 && hour < 15) return 'Selamat Siang'
    if (hour >= 15 && hour < 18) return 'Selamat Sore'
    return 'Selamat Malam'
  }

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
    return t.status !== 'DONE'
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
    if (!t || !t.transactionDate) {
      console.log('[WORKSPACE] Transaction missing date', { id: t?.id })
      return false
    }
    const parts = t.transactionDate.split('-')
    if (parts.length < 2) {
      console.log('[WORKSPACE] Invalid date format', { id: t.id, date: t.transactionDate })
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
    if (!t || typeof t.actualExpense !== 'number' || typeof t.budget !== 'number') {
      console.log('[WORKSPACE] Trip missing actualExpense/budget', { id: t?.id, title: t?.title })
      return false
    }
    return t.actualExpense < t.budget
  })

  // 5. Goals Stats
  console.log('[WORKSPACE] Goals processing', { total: goals.length })
  const activeGoals = goals.filter((g) => g && g.category !== "FINANCE" && g.category !== "TRAVEL").slice(0, 3)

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
    const nextStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE'
    updateTaskStatus(taskId, nextStatus)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: nextStatus === 'DONE' ? 'Tugas Selesai' : 'Tugas Diaktifkan',
      description: `${
        nextStatus === 'DONE' ? 'Menyelesaikan' : 'Membuka kembali'
      } tugas '${title}'.`,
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
      {/* COMMAND HEADER — Open Canvas (no boxed hero card clutter) */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[var(--border)]"
      >
        <div className="space-y-1">
          <h1 className="text-[26px] md:text-[30px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
            {getGreeting()}, {currentUser?.name || 'Pengguna'}
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)]">
            <span className="text-[var(--text-primary)] font-medium tabular-nums">
              {activeTasks.length} tugas aktif
            </span>
            {' · '}
            <span className="text-[var(--text-primary)] font-medium tabular-nums">
              {highPriorityTasks.length} prioritas tinggi
            </span>
            {' hari ini'}
          </p>
        </div>

        <span className="text-[13px] font-medium text-[var(--text-tertiary)] tabular-nums shrink-0">
          {currentTime || '00:00:00'}
        </span>
      </motion.div>

      {/* MAIN TWO COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* TODAY'S TASKS */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--surface)] rounded-[14px] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                  Tugas Hari Ini
                </h3>
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] bg-[var(--surface-secondary)] px-2 py-0.5 rounded-full tabular-nums">
                  {activeTasks.length}
                </span>
              </div>
              <Link
                href="/tasks"
                className="text-[12px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] flex items-center gap-0.5 transition-colors whitespace-nowrap"
              >
                <span>Kelola semua</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            {activeTasks.length > 0 ? (
              <div className="divide-y divide-[var(--border)]">
                {activeTasks.slice(0, 5).map((t, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Task', { index: idx, id: t?.id, title: t?.title, status: t?.status, priority: t?.priority, hasDueDate: !!t?.dueDate })
                  return (
                  <div
                    key={t.id}
                    className="flex items-start justify-between gap-3 px-5 py-3.5 hover:bg-[var(--surface-secondary)]/60 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() => handleTaskToggle(t.id, t.status, t.title)}
                        className="text-[var(--text-tertiary)] hover:text-[var(--accent)] mt-0.5 transition-colors cursor-pointer shrink-0"
                        aria-label={`Tandai ${t.title} selesai`}
                      >
                        <Circle className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {t.title}
                        </p>
                        {t.description && (
                          <p className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5">
                            {t.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {t.priority === 'HIGH' && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--danger)]/10 text-[var(--danger)]">
                          Tinggi
                        </span>
                      )}
                      {t.priority === 'MEDIUM' && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--warning)]/12 text-[var(--warning)]">
                          Sedang
                        </span>
                      )}
                      {t.priority === 'LOW' && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                          Rendah
                        </span>
                      )}
                      <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums whitespace-nowrap">
                        {t.dueDate}
                      </span>
                    </div>
                  </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-5 text-center">
                <CheckCircle2 className="w-6 h-6 text-[var(--text-tertiary)] mb-2" strokeWidth={1.5} />
                <p className="text-[13px] font-medium text-[var(--text-secondary)]">Tidak ada tugas aktif</p>
                <p className="text-[12px] text-[var(--text-tertiary)] mt-0.5">Semua pekerjaan hari ini sudah beres.</p>
              </div>
            )}
          </motion.div>

          {/* RECENT ACTIVITIES */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--surface)] rounded-[14px] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-4 border-b border-[var(--border)]">
              <Activity className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Aktivitas Terbaru
              </h3>
            </div>

            {activities.length > 0 ? (
              <div className="divide-y divide-[var(--border)]">
                {activities.slice(0, 5).map((act, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Activity', { index: idx, id: act?.id, type: act?.type, title: act?.title, hasTimestamp: !!act?.timestamp })
                  return (
                  <div key={act?.id || idx} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[var(--surface-secondary)]/40 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
                        {act.type === 'FINANCE' && <TrendingUp className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} />}
                        {act.type === 'TASK' && <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />}
                        {act.type === 'PROJECT' && <Shield className="w-4 h-4 text-[var(--info)]" strokeWidth={1.75} />}
                        {act.type === 'SOCIAL' && <HeartHandshake className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />}
                        {act.type === 'TRAVEL' && <Plane className="w-4 h-4 text-[var(--info)]" strokeWidth={1.75} />}
                        {!['FINANCE', 'TASK', 'PROJECT', 'SOCIAL', 'TRAVEL'].includes(act.type) && <Activity className="w-4 h-4" strokeWidth={1.75} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {act.title}
                        </p>
                        <p className="text-[12px] text-[var(--text-tertiary)] truncate">
                          {act.description}
                        </p>
                      </div>
                    </div>

                    <span className="text-[12px] text-[var(--text-tertiary)] tabular-nums shrink-0">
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
              <div className="flex flex-col items-center justify-center py-10 px-5 text-center">
                <p className="text-[13px] text-[var(--text-tertiary)]">Belum ada aktivitas tercatat.</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* RIGHT COLUMN (1/3) */}
        <div className="space-y-6">
          {/* COHESIVE FINANCE & SOCIAL SUMMARY (Flat hairline dividers, no nested box soup) */}
          <motion.div
            variants={itemVariants}
            className="bg-[var(--surface)] rounded-[14px] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[var(--border)]">
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Ringkasan Keuangan
              </h3>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {/* Total Net Worth */}
              <div className="px-5 py-5">
                <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Kekayaan Bersih
                </p>
                <h4 className="text-[28px] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums mt-1 leading-tight">
                  {formatCurrency(netWorth)}
                </h4>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-3.5 border-t border-[var(--border)]">
                  <div>
                    <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Pemasukan</p>
                    <p className="text-[13px] font-semibold text-[var(--success)] tabular-nums mt-0.5">
                      {formatCurrency(monthlyIncome)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Pengeluaran</p>
                    <p className="text-[13px] font-semibold text-[var(--danger)] tabular-nums mt-0.5">
                      {formatCurrency(monthlyExpense)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Amplop Spent */}
              <div className="px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Amplop Sosial
                  </p>
                  <h4 className="text-[18px] font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                    {formatCurrency(totalKondanganSpent)}
                  </h4>
                </div>
                <div className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-4 h-4" strokeWidth={1.75} />
                </div>
              </div>

              {/* Quick Navigation (Single-line buttons) */}
              <div className="p-4 grid grid-cols-2 gap-2.5 bg-[var(--surface-secondary)]/45">
                <Link
                  href="/finance"
                  className="nx-button-primary whitespace-nowrap text-[13px] px-3"
                >
                  Keuangan
                </Link>
                <Link
                  href="/kondangan"
                  className="nx-button-secondary whitespace-nowrap text-[13px] px-3"
                >
                  Kondangan
                </Link>
              </div>
            </div>
          </motion.div>

          {/* ACTIVE GOALS / WISHLIST */}
          {FEATURE_VISIBILITY.wishlist && (
          <motion.div
            variants={itemVariants}
            className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" />
                Wishlist ({goals.filter(g => g && g.category !== 'FINANCE' && g.category !== 'TRAVEL').length})
              </h3>
              <Link
                href="/wishlist"
                className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeGoals.length > 0 ? (
              <div className="space-y-4">
                {activeGoals.map((g, idx) => {
                  if (typeof console !== 'undefined') console.log('[RENDER] Goal', { index: idx, id: g?.id, name: g?.title, category: g?.category, currentAmount: g?.currentValue, targetAmount: g?.targetValue, hasColor: !!g?.color })
                  const isFinancial = !g.category || g.category === 'FINANCE'
                  const progress = isFinancial
                    ? g.targetValue > 0
                      ? (g.currentValue / g.targetValue) * 100
                      : 0
                    : g.currentValue // non-financial goals store percentage directly in currentValue (out of 100 targetValue)

                  return (
                    <div key={g.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <div>
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                            {g.title}
                          </span>
                          <span className="text-[8px] font-bold ml-1.5 uppercase px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded">
                            {g.category || 'FINANCE'}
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
                          ? `${formatCurrency(g.currentValue)} / ${formatCurrency(
                              g.targetValue
                            )}`
                          : `${g.currentValue}% selesai`}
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
          )}

          {/* UPCOMING TRAVEL */}
          {FEATURE_VISIBILITY.travel && (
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
                  if (typeof console !== 'undefined') console.log('[RENDER] Trip', { index: idx, id: trip?.id, title: trip?.title, destination: trip?.destination, actualExpense: trip?.actualExpense, budget: trip?.budget, startDate: trip?.startDate })
                  const spentPercent = trip.budget > 0 ? (trip.actualExpense / trip.budget) * 100 : 0
                  return (
                    <div
                      key={trip.id}
                      className="p-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-100 dark:border-zinc-800/60"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                            {trip.title}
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
                          <span>Spent: {formatCurrency(trip.actualExpense)}</span>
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
          )}
        </div>
      </div>
    </motion.div>
  )
}
