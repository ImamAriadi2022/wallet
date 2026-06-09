"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency, formatDate } from '@/lib/formatter'
import {
  Target, Heart, Monitor, Plane, Bike, Shield,
  Calendar, Plus, X, TrendingUp,
} from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  heart: Heart,
  monitor: Monitor,
  plane: Plane,
  bike: Bike,
  shield: Shield,
  target: Target,
}

const colorOptions = [
  { label: 'Pink', value: '#ec4899' },
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Orange', value: '#f97316' },
  { label: 'Green', value: '#10b981' },
]

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

const GoalsPage = () => {
  const { goals, addGoal, addGoalProgress } = useApp()
  const [showAddModal, setShowAddModal] = useState(false)
  const [showProgressModal, setShowProgressModal] = useState<string | null>(null)
  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', deadline: '', color: '#8b5cf6' })
  const [progressAmount, setProgressAmount] = useState('')

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
  }

  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0)
  const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0)
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0

  const handleAddGoal = () => {
    if (!newGoal.name || !newGoal.targetAmount) return
    addGoal({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: newGoal.name,
      targetAmount: Number(newGoal.targetAmount),
      currentAmount: 0,
      deadline: newGoal.deadline || undefined,
      icon: 'target',
      color: newGoal.color,
    })
    setNewGoal({ name: '', targetAmount: '', deadline: '', color: '#8b5cf6' })
    setShowAddModal(false)
  }

  const handleAddProgress = (goalId: string) => {
    if (!progressAmount) return
    addGoalProgress(goalId, Number(progressAmount))
    setProgressAmount('')
    setShowProgressModal(null)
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
            <Target className="w-8 h-8 text-violet-500" />
            Financial Goals
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Lacak tujuan keuanganmu
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Buat Goal
        </button>
      </motion.div>

      {/* OVERALL PROGRESS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Progress Keseluruhan
            </span>
            <p className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">
              {formatCurrency(totalCurrent)} / {formatCurrency(totalTarget)}
            </p>
          </div>
          <span className="text-2xl font-black text-violet-600 dark:text-violet-400">
            {overallProgress.toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(overallProgress, 100)}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
          />
        </div>
      </motion.div>

      {/* GOALS GRID */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {goals.map((goal) => {
          const IconComponent = goal.icon ? iconMap[goal.icon] : Target
          const progress = (goal.currentAmount / goal.targetAmount) * 100
          const remaining = goal.targetAmount - goal.currentAmount

          return (
            <div
              key={goal.id}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${goal.color || '#7c3aed'}20`, color: goal.color || '#7c3aed' }}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-zinc-900 dark:text-white">
                  {progress.toFixed(0)}%
                </span>
              </div>

              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-1">
                {goal.name}
              </h3>

              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color || '#7c3aed' }}
                />
              </div>

              <div className="space-y-1.5 mt-auto">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Terkumpul</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(goal.currentAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Target</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Sisa</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(remaining)}
                  </span>
                </div>
                {goal.deadline && (
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                    <Calendar className="w-3 h-3" />
                    <span>Target {formatDate(goal.deadline)}</span>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setShowProgressModal(goal.id)
                  setProgressAmount('')
                }}
                className="mt-4 w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Tambah Progress
              </button>
            </div>
          )
        })}
      </motion.div>

      {/* ADD GOAL MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            key="add-goal-modal"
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
                  Buat Goal Baru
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
                    Nama Goal
                  </label>
                  <input
                    type="text"
                    value={newGoal.name}
                    onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                    placeholder="Contoh: Dana Nikah"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Target Nominal
                  </label>
                  <input
                    type="number"
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Deadline <span className="text-zinc-500 normal-case tracking-normal">(opsional)</span>
                  </label>
                  <input
                    type="date"
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Warna
                  </label>
                  <select
                    value={newGoal.color}
                    onChange={(e) => setNewGoal({ ...newGoal, color: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  >
                    {colorOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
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
                  onClick={handleAddGoal}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold transition-colors"
                >
                  Simpan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD PROGRESS MODAL */}
      <AnimatePresence>
        {showProgressModal && (
          <motion.div
            key="add-progress-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => { setShowProgressModal(null); setProgressAmount('') }}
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
                  Tambah Progress
                </h3>
                <button
                  onClick={() => { setShowProgressModal(null); setProgressAmount('') }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                  Jumlah
                </label>
                <input
                  type="number"
                  value={progressAmount}
                  onChange={(e) => setProgressAmount(e.target.value)}
                  placeholder="Rp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowProgressModal(null); setProgressAmount('') }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-sm font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddProgress(showProgressModal)}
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

export default GoalsPage
