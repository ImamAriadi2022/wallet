'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { formatCurrency, formatDate } from '@/lib/formatter'
import {
  Target,
  Heart,
  Monitor,
  Plane,
  Bike,
  Shield,
  Calendar,
  Plus,
  X,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import { Goal, GoalCategory } from '@/types'

const iconMap: Record<string, React.ElementType> = {
  heart: Heart,
  monitor: Monitor,
  plane: Plane,
  bike: Bike,
  shield: Shield,
  target: Target,
  briefcase: Briefcase,
  graduation: GraduationCap,
}

const categoryIcons: Record<GoalCategory, string> = {
  FINANCIAL: 'heart',
  CAREER: 'briefcase',
  EDUCATION: 'graduation',
  PROJECT: 'monitor',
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
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

const GoalsPage = () => {
  const { goals, addGoal, addGoalProgress, addActivityLog } = useApp()
  const [showAddModal, setShowAddModal] = useState(false)
  const [showProgressModal, setShowProgressModal] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>('ALL')

  // Form State
  const [newName, setNewName] = useState('')
  const [newTargetAmount, setNewTargetAmount] = useState('')
  const [newDeadline, setNewDeadline] = useState('')
  const [newColor, setNewColor] = useState('#8b5cf6')
  const [newCategory, setNewCategory] = useState<GoalCategory>('FINANCIAL')

  const [progressAmount, setProgressAmount] = useState('')

  // Filters logic
  const filteredGoals = goals.filter((g) => {
    if (activeTab === 'ALL') return true
    return g.category === activeTab
  })

  // Calculations for Financial Summary
  const financialGoals = goals.filter((g) => !g.category || g.category === 'FINANCIAL')
  const totalFinancialTarget = financialGoals.reduce((sum, g) => sum + g.targetAmount, 0)
  const totalFinancialCurrent = financialGoals.reduce((sum, g) => sum + g.currentAmount, 0)
  const overallFinancialProgress =
    totalFinancialTarget > 0 ? (totalFinancialCurrent / totalFinancialTarget) * 100 : 0

  // General Goals stats
  const totalGoalsCount = goals.length
  const completedGoalsCount = goals.filter((g) => {
    const isFin = !g.category || g.category === 'FINANCIAL'
    const progress = isFin ? (g.currentAmount / g.targetAmount) * 100 : g.currentAmount
    return progress >= 100
  }).length

  const handleAddGoal = () => {
    if (!newName || !newTargetAmount) return

    const selectedCategory = newCategory
    const createdGoal: Goal = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: newName,
      targetAmount: Number(newTargetAmount),
      currentAmount: 0,
      deadline: newDeadline || undefined,
      icon: categoryIcons[selectedCategory] || 'target',
      color: newColor,
      category: selectedCategory,
    }

    addGoal(createdGoal)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'FINANCE',
      title: 'Goal Baru Ditambahkan',
      description: `Membuat target baru '${newName}' di kategori ${selectedCategory}.`,
      timestamp: new Date().toISOString(),
    })

    setNewName('')
    setNewTargetAmount('')
    setNewDeadline('')
    setNewColor('#8b5cf6')
    setNewCategory('FINANCIAL')
    setShowAddModal(false)
  }

  const handleAddProgress = (goalId: string) => {
    if (!progressAmount) return
    addGoalProgress(goalId, Number(progressAmount))

    const targetGoal = goals.find((g) => g.id === goalId)
    if (targetGoal) {
      addActivityLog({
        id: `act-${Date.now()}`,
        type: 'FINANCE',
        title: 'Progress Goal Diperbarui',
        description: `Menambahkan progress sebesar ${progressAmount}${
          targetGoal.category === 'FINANCIAL' ? ' Rupiah' : '%'
        } pada target '${targetGoal.name}'.`,
        timestamp: new Date().toISOString(),
      })
    }

    setProgressAmount('')
    setShowProgressModal(null)
  }

  const getProgressDetails = (goal: Goal) => {
    const isFinancial = !goal.category || goal.category === 'FINANCIAL'
    const progress = isFinancial
      ? goal.targetAmount > 0
        ? (goal.currentAmount / goal.targetAmount) * 100
        : 0
      : goal.currentAmount // non-financial goals store percentage directly (out of 100)

    const remaining = goal.targetAmount - goal.currentAmount

    return { isFinancial, progress, remaining }
  }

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Target className="w-8 h-8 text-violet-500" />
            Goals OS
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Lacak sasaran keuangan, karier, akademis, dan pencapaian proyek Anda dalam satu dashboard.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 text-white text-xs font-extrabold shadow-lg shadow-violet-500/10 active:scale-95 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Goal</span>
        </button>
      </motion.div>

      {/* TABS SELECTOR */}
      <motion.div
        variants={itemVariants}
        className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full sm:w-auto self-start"
      >
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'ALL'
              ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Semua ({totalGoalsCount})
        </button>
        <button
          onClick={() => setActiveTab('FINANCIAL')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'FINANCIAL'
              ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Keuangan ({financialGoals.length})
        </button>
        <button
          onClick={() => setActiveTab('CAREER')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'CAREER'
              ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Karier ({goals.filter((g) => g.category === 'CAREER').length})
        </button>
        <button
          onClick={() => setActiveTab('EDUCATION')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'EDUCATION'
              ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Pendidikan ({goals.filter((g) => g.category === 'EDUCATION').length})
        </button>
        <button
          onClick={() => setActiveTab('PROJECT')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'PROJECT'
              ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          Proyek ({goals.filter((g) => g.category === 'PROJECT').length})
        </button>
      </motion.div>

      {/* SUMMARY OVERVIEW */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Financial Progress card */}
        <div className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                Tabungan Keuangan Global
              </span>
              <p className="text-base font-black text-zinc-900 dark:text-white mt-0.5">
                {formatCurrency(totalFinancialCurrent)} / {formatCurrency(totalFinancialTarget)}
              </p>
            </div>
            <span className="text-xl font-black text-violet-600 dark:text-violet-400">
              {overallFinancialProgress.toFixed(0)}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(overallFinancialProgress, 100)}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
            />
          </div>
        </div>

        {/* Aggregate Completion Card */}
        <div className="glass-card rounded-2xl p-5 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Sasaran Tercapai
            </span>
            <h4 className="text-2xl font-black text-zinc-900 dark:text-white">
              {completedGoalsCount} <span className="text-zinc-450 text-sm font-semibold">dari {totalGoalsCount}</span>
            </h4>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center border border-amber-100 dark:border-amber-900/30">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </motion.div>

      {/* GOALS CARDS GRID */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {filteredGoals.map((goal) => {
          const { isFinancial, progress, remaining } = getProgressDetails(goal)
          const isDone = progress >= 100

          const specificIcon = goal.icon ? iconMap[goal.icon] : Target
          const IconComponent = specificIcon || Target

          return (
            <div
              key={goal.id}
              className={`glass-card rounded-3xl p-5 shadow-sm border transition-all flex flex-col justify-between space-y-4 ${
                isDone
                  ? 'border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5'
                  : 'border-zinc-200/50 dark:border-zinc-800/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner"
                    style={{
                      backgroundColor: `${goal.color || '#7c3aed'}15`,
                      color: goal.color || '#7c3aed',
                      borderColor: `${goal.color || '#7c3aed'}30`,
                    }}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-zinc-50 dark:bg-zinc-900 border text-zinc-500">
                      {goal.category || 'FINANCIAL'}
                    </span>
                    <span className="text-sm font-black text-zinc-900 dark:text-white">
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                </div>

                <h3 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
                  {goal.name}
                </h3>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color || '#7c3aed' }}
                />
              </div>

              {/* Values Detail */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
                <div className="flex justify-between text-[10px]">
                  <span className="text-zinc-400 font-semibold">Tercapai</span>
                  <span className="font-extrabold text-zinc-700 dark:text-zinc-300">
                    {isFinancial ? formatCurrency(goal.currentAmount) : `${goal.currentAmount}%`}
                  </span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-zinc-400 font-semibold">Sasaran</span>
                  <span className="font-extrabold text-zinc-700 dark:text-zinc-300">
                    {isFinancial ? formatCurrency(goal.targetAmount) : `${goal.targetAmount}%`}
                  </span>
                </div>
                {!isDone && (
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-semibold">Sisa</span>
                    <span className="font-extrabold text-zinc-700 dark:text-zinc-300">
                      {isFinancial ? formatCurrency(remaining) : `${remaining}%`}
                    </span>
                  </div>
                )}

                {goal.deadline && (
                  <div className="flex items-center gap-1 text-[9px] text-zinc-400 mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Target: {formatDate(goal.deadline)}</span>
                  </div>
                )}
              </div>

              {!isDone && (
                <button
                  onClick={() => {
                    setShowProgressModal(goal.id)
                    setProgressAmount('')
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-200/50 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-300 text-xs font-bold transition-all mt-2 active:scale-95"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Update Progress</span>
                </button>
              )}
            </div>
          )
        })}
        {filteredGoals.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-10 text-zinc-450 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <p className="text-xs">Tidak ada sasaran dalam kategori ini.</p>
          </div>
        )}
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
                <h3 className="text-base font-black text-zinc-900 dark:text-white">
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Kategori Goal
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as GoalCategory)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all font-semibold"
                    >
                      <option value="FINANCIAL">Keuangan</option>
                      <option value="CAREER">Karier</option>
                      <option value="EDUCATION">Pendidikan</option>
                      <option value="PROJECT">Proyek</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Warna Kartu
                    </label>
                    <select
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all font-semibold"
                    >
                      {colorOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Nama Goal
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={
                      newCategory === 'FINANCIAL'
                        ? 'Contoh: Dana Nikah'
                        : newCategory === 'CAREER'
                          ? 'Contoh: Naik Jabatan Senior'
                          : 'Contoh: Lulus TOEFL 600'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    {newCategory === 'FINANCIAL' ? 'Target Nominal (Rp)' : 'Target Progress (%)'}
                  </label>
                  <input
                    type="number"
                    value={newTargetAmount}
                    onChange={(e) => setNewTargetAmount(e.target.value)}
                    placeholder={newCategory === 'FINANCIAL' ? 'Contoh: 50000000' : '100'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Tenggat Waktu <span className="text-zinc-500 normal-case tracking-normal">(opsional)</span>
                  </label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddGoal}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 text-white text-xs font-bold shadow-md shadow-violet-500/10 transition-all"
                >
                  Simpan Goal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPDATE PROGRESS MODAL */}
      <AnimatePresence>
        {showProgressModal && (
          <motion.div
            key="add-progress-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => {
              setShowProgressModal(null)
              setProgressAmount('')
            }}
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
                <h3 className="text-base font-black text-zinc-900 dark:text-white">
                  Update Progress
                </h3>
                <button
                  onClick={() => {
                    setShowProgressModal(null)
                    setProgressAmount('')
                  }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                  Tambahan Capaian
                </label>
                <input
                  type="number"
                  value={progressAmount}
                  onChange={(e) => setProgressAmount(e.target.value)}
                  placeholder={
                    goals.find((g) => g.id === showProgressModal)?.category === 'FINANCIAL'
                      ? 'Rp'
                      : '%'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setShowProgressModal(null)
                    setProgressAmount('')
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddProgress(showProgressModal)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 text-white text-xs font-bold shadow-md shadow-violet-500/10 transition-all"
                >
                  Simpan Progress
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
