"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency, formatShortDate } from '@/lib/formatter'
import {
  Plane, MapPin, CalendarRange, Wallet, TrendingUp, PiggyBank, Plus, X,
} from 'lucide-react'

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

const TravelPage = () => {
  const { trips, addTrip, addTripExpense } = useApp()
  const [showAddModal, setShowAddModal] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState<string | null>(null)
  const [newTrip, setNewTrip] = useState({ name: '', destination: '', budget: '', startDate: '', endDate: '' })
  const [expenseAmount, setExpenseAmount] = useState('')

  const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0)
  const totalSpent = trips.reduce((sum, t) => sum + t.spent, 0)
  const totalRemaining = totalBudget - totalSpent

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

  const getTripProgress = (spent: number, budget: number) => {
    if (budget === 0) return 0
    return (spent / budget) * 100
  }

  const handleAddTrip = () => {
    if (!newTrip.name || !newTrip.destination || !newTrip.budget || !newTrip.startDate || !newTrip.endDate) return
    addTrip({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: newTrip.name,
      destination: newTrip.destination,
      budget: Number(newTrip.budget),
      spent: 0,
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
    })
    setNewTrip({ name: '', destination: '', budget: '', startDate: '', endDate: '' })
    setShowAddModal(false)
  }

  const handleAddExpense = (tripId: string) => {
    if (!expenseAmount) return
    addTripExpense(tripId, Number(expenseAmount))
    setExpenseAmount('')
    setShowExpenseModal(null)
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Plane className="w-8 h-8 text-violet-500" />
            Travel Budget
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola budget perjalanan
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Buat Trip
        </button>
      </motion.div>

      {/* OVERALL STATS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Budget
            </span>
            <Wallet className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalBudget)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Terpakai
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSpent)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Sisa
            </span>
            <PiggyBank className="w-4 h-4 text-amber-500" />
          </div>
          <p className={`text-2xl font-extrabold ${totalRemaining >= 0 ? 'text-zinc-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
            {formatCurrency(totalRemaining)}
          </p>
        </div>
      </motion.div>

      {/* TRIPS LIST */}
      <motion.div variants={itemVariants} className="space-y-4">
        {trips.map((trip) => {
          const progress = getTripProgress(trip.spent, trip.budget)
          const remaining = trip.budget - trip.spent
          const remainingPercent = trip.budget > 0 ? (remaining / trip.budget) * 100 : 0

          return (
            <div
              key={trip.id}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {trip.name}
                    </h3>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" />
                        {trip.destination}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <CalendarRange className="w-3 h-3" />
                        {formatShortDate(trip.startDate)} - {formatShortDate(trip.endDate)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:text-right">
                  <div>
                    <span className="text-[10px] text-zinc-400">Budget</span>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(trip.budget)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400">Terpakai</span>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(trip.spent)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400">Sisa</span>
                    <p className={`text-sm font-bold ${remaining >= 0 ? 'text-zinc-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
                      {formatCurrency(remaining)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Progress Budget</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    {progress.toFixed(0)}% terpakai ({remainingPercent.toFixed(0)}% sisa)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={`h-full rounded-full ${progress > 80 ? 'bg-red-500' : progress > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setShowExpenseModal(trip.id)
                  setExpenseAmount('')
                }}
                className="mt-4 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Pengeluaran
              </button>
            </div>
          )
        })}

        {trips.length === 0 && (
          <div className="glass-card rounded-2xl p-10 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 text-center">
            <Plane className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
            <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">Belum ada perjalanan</p>
            <p className="text-[10px] text-zinc-400 mt-1">Mulai rencanakan perjalanan pertamamu</p>
          </div>
        )}
      </motion.div>

      {/* ADD TRIP MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            key="add-trip-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="glass-card w-full max-w-md rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Buat Trip Baru
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Nama Trip
                  </label>
                  <input
                    type="text"
                    value={newTrip.name}
                    onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                    placeholder="Contoh: Bandung 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Destinasi
                  </label>
                  <input
                    type="text"
                    value={newTrip.destination}
                    onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                    placeholder="Contoh: Bandung"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Budget
                  </label>
                  <input
                    type="number"
                    value={newTrip.budget}
                    onChange={(e) => setNewTrip({ ...newTrip, budget: e.target.value })}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      value={newTrip.startDate}
                      onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      value={newTrip.endDate}
                      onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddTrip}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold transition-colors"
                >
                  Simpan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD EXPENSE MODAL */}
      <AnimatePresence>
        {showExpenseModal && (
          <motion.div
            key="add-expense-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => { setShowExpenseModal(null); setExpenseAmount('') }}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="glass-card w-full max-w-sm rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Tambah Pengeluaran
                </h3>
                <button
                  onClick={() => { setShowExpenseModal(null); setExpenseAmount('') }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                  Nominal
                </label>
                <input
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Rp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowExpenseModal(null); setExpenseAmount('') }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddExpense(showExpenseModal)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold transition-colors"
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

export default TravelPage
