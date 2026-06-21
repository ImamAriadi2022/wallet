"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatDate } from "@/lib/formatter"
import {
  Target, Heart, Monitor, Plane, Bike, Shield, Calendar, Plus, X, 
  TrendingUp, Briefcase, GraduationCap, Sparkles, CheckSquare, 
  ChevronDown, ChevronUp, Link2, ListTodo, FolderKanban, AlertCircle,
  Send, Edit2
} from "lucide-react"
import { Goal, GoalCategory } from "@/types"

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

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const categoryIcons: Record<GoalCategory, string> = {
  FINANCIAL: "heart",
  CAREER: "briefcase",
  EDUCATION: "graduation",
  PROJECT: "monitor",
  LIFE: "target"
}

const colorOptions = [
  { label: "Pink", value: "#ec4899" },
  { label: "Violet", value: "#8b5cf6" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Orange", value: "#f97316" },
  { label: "Green", value: "#10b981" },
]

export default function GoalsPage() {
  const { 
    goals, addGoal, addGoalProgress, addGoalMilestone, toggleGoalMilestone,
    tasks, projects, addActivityLog, logAIFeedback 
  } = useApp()

  const [showAddModal, setShowAddModal] = useState(false)
  const [showProgressModal, setShowProgressModal] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>("ALL")
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null)

  // AI Roadmap Modal States
  const [showAIModal, setShowAIModal] = useState<Goal | null>(null)
  const [aiMilestone1, setAiMilestone1] = useState("")
  const [aiMilestone2, setAiMilestone2] = useState("")
  const [aiMilestone3, setAiMilestone3] = useState("")
  const [aiRevisionReason, setAiRevisionReason] = useState("")
  const [aiOriginalMilestones, setAiOriginalMilestones] = useState<string[]>([])

  // Form States
  const [newName, setNewName] = useState("")
  const [newTargetAmount, setNewTargetAmount] = useState("")
  const [newDeadline, setNewDeadline] = useState("")
  const [newColor, setNewColor] = useState("#8b5cf6")
  const [newCategory, setNewCategory] = useState<GoalCategory>("FINANCIAL")
  const [progressAmount, setProgressAmount] = useState("")

  // Milestone inline form state
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("")

  // Filter logic
  const filteredGoals = goals.filter((g) => {
    if (activeTab === "ALL") return true
    return g.category === activeTab
  })

  // Stats
  const financialGoals = goals.filter((g) => !g.category || g.category === "FINANCIAL")
  const totalFinancialTarget = financialGoals.reduce((sum, g) => sum + g.targetAmount, 0)
  const totalFinancialCurrent = financialGoals.reduce((sum, g) => sum + g.currentAmount, 0)
  const overallFinancialProgress =
    totalFinancialTarget > 0 ? (totalFinancialCurrent / totalFinancialTarget) * 100 : 0

  const totalGoalsCount = goals.length
  const completedGoalsCount = goals.filter((g) => {
    const isFin = !g.category || g.category === "FINANCIAL"
    const pct = isFin ? (g.currentAmount / g.targetAmount) * 100 : g.currentAmount
    return pct >= 100
  }).length

  const handleAddGoal = () => {
    if (!newName || !newTargetAmount) return

    const selectedCategory = newCategory
    const createdGoal: Goal = {
      id: `goal-${Date.now()}`,
      name: newName,
      targetAmount: Number(newTargetAmount),
      currentAmount: 0,
      deadline: newDeadline || undefined,
      icon: categoryIcons[selectedCategory] || "target",
      color: newColor,
      category: selectedCategory,
      milestones: [],
      relatedTasks: [],
      relatedProjects: []
    }

    addGoal(createdGoal)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "FINANCE",
      title: "Goal Baru Ditambahkan",
      description: `Membuat target baru '${newName}' di kategori ${selectedCategory}.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setNewName("")
    setNewTargetAmount("")
    setNewDeadline("")
    setNewColor("#8b5cf6")
    setNewCategory("FINANCIAL")
    setShowAddModal(false)
  }

  const handleAddProgress = (goalId: string) => {
    if (!progressAmount) return
    addGoalProgress(goalId, Number(progressAmount))

    const targetGoal = goals.find((g) => g.id === goalId)
    if (targetGoal) {
      addActivityLog({
        id: `act-${Date.now()}`,
        type: "FINANCE",
        title: "Progress Goal Diperbarui",
        description: `Menambahkan progress sebesar ${progressAmount}${
          targetGoal.category === "FINANCIAL" ? " Rupiah" : "%"
        } pada target '${targetGoal.name}'.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })
    }

    setProgressAmount("")
    setShowProgressModal(null)
  }

  const handleAddMilestone = (goalId: string) => {
    if (!newMilestoneTitle.trim()) return
    addGoalMilestone(goalId, newMilestoneTitle.trim())
    
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "FINANCE",
      title: "Milestone Goal Ditambahkan",
      description: `Menambahkan milestone '${newMilestoneTitle}' ke target.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setNewMilestoneTitle("")
  }

  // Trigger AI Roadmap Generator simulation
  const handleTriggerAIRoadmap = (goal: Goal) => {
    const defaultMilestones = [
      `Tahap 1: Analisis kebutuhan & riset dasar untuk pencapaian target "${goal.name}"`,
      `Tahap 2: Sisihkan alokasi mingguan konstan & kurangi pengeluaran konsumtif non-esensial`,
      `Tahap 3: Evaluasi berkala & pastikan review performa target tercapai tepat deadline`
    ]
    setAiOriginalMilestones(defaultMilestones)
    setAiMilestone1(defaultMilestones[0])
    setAiMilestone2(defaultMilestones[1])
    setAiMilestone3(defaultMilestones[2])
    setAiRevisionReason("")
    setShowAIModal(goal)
  }

  // Save AI Roadmap
  const handleSaveAIRoadmap = () => {
    if (!showAIModal) return

    const selectedMilestones = [aiMilestone1, aiMilestone2, aiMilestone3].filter(Boolean)
    
    selectedMilestones.forEach(m => {
      addGoalMilestone(showAIModal.id, m)
    })

    logAIFeedback("goal_roadmap", aiOriginalMilestones, {
      milestones: selectedMilestones,
      revisionReason: aiRevisionReason || "Penyelarasan strategi roadmap personal pengguna"
    })

    alert("3 Milestone roadmap strategis berhasil disisipkan ke target Anda dan log feedback AI tersimpan!")
    setShowAIModal(null)
  }

  const getProgressDetails = (goal: Goal) => {
    const isFinancial = !goal.category || goal.category === "FINANCIAL"
    const progress = isFinancial
      ? goal.targetAmount > 0
        ? (goal.currentAmount / goal.targetAmount) * 100
        : 0
      : goal.currentAmount

    const remaining = goal.targetAmount - goal.currentAmount

    return { isFinancial, progress, remaining }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120 } }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Target className="w-7 h-7 text-violet-500" />
            Goals OS
          </h2>
          <p className="text-zinc-550 dark:text-zinc-400 mt-1 text-xs font-semibold">
            Lacak sasaran keuangan, karier, akademis, dan pencapaian proyek Anda dengan milestones terintegrasi.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-650 hover:bg-violet-600 text-white text-xs font-extrabold shadow-lg shadow-violet-500/10 active:scale-95 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Goal</span>
        </button>
      </motion.div>

      {/* TABS SELECTOR */}
      <motion.div
        variants={itemVariants}
        className="flex bg-zinc-105 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full sm:w-auto self-start overflow-x-auto no-scrollbar"
      >
        {[
          { id: "ALL", label: `Semua (${totalGoalsCount})` },
          { id: "FINANCIAL", label: `Keuangan (${financialGoals.length})` },
          { id: "CAREER", label: `Karier (${goals.filter((g) => g.category === "CAREER").length})` },
          { id: "EDUCATION", label: `Pendidikan (${goals.filter((g) => g.category === "EDUCATION").length})` },
          { id: "PROJECT", label: `Proyek (${goals.filter((g) => g.category === "PROJECT").length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* SUMMARY OVERVIEW */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                Tabungan Keuangan Global
              </span>
              <p className="text-base font-black text-zinc-900 dark:text-white mt-0.5">
                {formatCurrency(totalFinancialCurrent)} / {formatCurrency(totalFinancialTarget)}
              </p>
            </div>
            <span className="text-sm font-black text-violet-600 dark:text-violet-450">
              {overallFinancialProgress.toFixed(0)}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden border border-zinc-200/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(overallFinancialProgress, 100)}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
              Sasaran Tercapai
            </span>
            <h4 className="text-xl font-black text-zinc-900 dark:text-white">
              {completedGoalsCount} <span className="text-zinc-450 text-xs font-semibold">dari {totalGoalsCount}</span>
            </h4>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center border border-amber-100 dark:border-amber-900/30 shadow-inner">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
        </div>
      </motion.div>

      {/* GOALS CARDS GRID */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGoals.map((goal) => {
          const { isFinancial, progress, remaining } = getProgressDetails(goal)
          const isDone = progress >= 100
          const isExpanded = expandedGoalId === goal.id

          const specificIcon = goal.icon ? iconMap[goal.icon] : Target
          const IconComponent = specificIcon || Target

          // Related workspace connections
          const relatedProjList = projects.filter(p => goal.relatedProjects?.includes(p.id) || p.title.toLowerCase().includes(goal.name.toLowerCase().split(" ")[0]))
          const relatedTaskList = tasks.filter(t => goal.relatedTasks?.includes(t.id) || t.title.toLowerCase().includes(goal.name.toLowerCase().split(" ")[0]))

          return (
            <div
              key={goal.id}
              className={`bg-white dark:bg-zinc-900 rounded-3xl p-5 shadow-sm border transition-all flex flex-col justify-between space-y-4 relative ${
                isDone
                  ? "border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5"
                  : "border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner"
                    style={{
                      backgroundColor: `${goal.color || "#7c3aed"}15`,
                      color: goal.color || "#7c3aed",
                      borderColor: `${goal.color || "#7c3aed"}30`,
                    }}
                  >
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-zinc-105 dark:bg-zinc-950 border border-zinc-200 text-zinc-500">
                      {goal.category || "FINANCIAL"}
                    </span>
                    <span className="text-xs font-black text-zinc-900 dark:text-white">
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                </div>

                <h3 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
                  {goal.name}
                </h3>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-950/60 rounded-full overflow-hidden border border-zinc-200/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color || "#7c3aed" }}
                />
              </div>

              {/* Values Detail */}
              <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
                <div className="flex justify-between text-[10px]">
                  <span className="text-zinc-400 font-semibold">Tercapai</span>
                  <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
                    {isFinancial ? formatCurrency(goal.currentAmount) : `${goal.currentAmount}%`}
                  </span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-zinc-400 font-semibold">Sasaran</span>
                  <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
                    {isFinancial ? formatCurrency(goal.targetAmount) : `${goal.targetAmount}%`}
                  </span>
                </div>
                {!isDone && (
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-semibold">Sisa</span>
                    <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
                      {isFinancial ? formatCurrency(remaining) : `${remaining}%`}
                    </span>
                  </div>
                )}

                {goal.deadline && (
                  <div className="flex items-center gap-1 text-[9px] text-zinc-400 mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Target: {formatDate(goal.deadline)}</span>
                  </div>
                )}
              </div>

              {/* Expand Details Trigger */}
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-850 flex flex-col gap-2">
                <button
                  onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                  className="w-full py-1 text-[9px] font-black uppercase text-zinc-500 dark:text-zinc-400 hover:text-violet-500 flex items-center justify-center gap-1 transition-all"
                >
                  <span>Milestones &amp; Hubungan ({ (goal.milestones || []).length })</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {/* Expanded Sections */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden space-y-4 pt-2"
                    >
                      {/* 1. Milestones Checklist */}
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                            <CheckSquare className="w-3 h-3 text-violet-500" /> Milestones Checklist
                          </span>
                          
                          <button
                            type="button"
                            onClick={() => handleTriggerAIRoadmap(goal)}
                            className="text-[9px] font-black text-violet-600 dark:text-violet-400 hover:text-violet-500 flex items-center gap-0.5"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-violet-500" />
                            <span>✨ Buat Roadmap AI</span>
                          </button>
                        </div>
                        
                        <div className="space-y-1.5">
                          {(goal.milestones || []).map((m) => (
                            <label
                              key={m.id}
                              className="flex items-center gap-2 text-[10px] font-semibold text-zinc-650 dark:text-zinc-350 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={m.completed}
                                onChange={() => toggleGoalMilestone(goal.id, m.id)}
                                className="rounded text-violet-600 focus:ring-violet-500 w-3.5 h-3.5 border-zinc-300 dark:border-zinc-800"
                              />
                              <span className={m.completed ? "line-through text-zinc-450" : ""}>{m.title}</span>
                            </label>
                          ))}
                        </div>

                        {/* Add milestone inline input */}
                        <div className="flex gap-1 pt-1.5">
                          <input
                            type="text"
                            placeholder="Milestone Baru..."
                            value={newMilestoneTitle}
                            onChange={(e) => setNewMilestoneTitle(e.target.value)}
                            className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-[10px] font-medium dark:text-white outline-none"
                          />
                          <button
                            onClick={() => handleAddMilestone(goal.id)}
                            className="bg-violet-600 text-white rounded-lg px-2.5 text-[9px] font-bold"
                          >
                            Tambah
                          </button>
                        </div>
                      </div>

                      {/* 2. Workspace Bindings */}
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2">
                        <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                          <Link2 className="w-3 h-3 text-pink-500" /> Item Terkait Workspace
                        </span>

                        <div className="space-y-2">
                          {/* Related projects */}
                          <div className="space-y-1">
                            <span className="text-[7px] uppercase font-bold text-zinc-450 block">Proyek</span>
                            {relatedProjList.length === 0 ? (
                              <span className="text-[9px] text-zinc-400 italic">Tidak ada proyek terkait</span>
                            ) : (
                              relatedProjList.map(p => (
                                <div key={p.id} className="flex items-center gap-1 text-[9px] font-bold text-zinc-600 dark:text-zinc-350">
                                  <FolderKanban className="w-3.5 h-3.5 text-zinc-400" />
                                  <span>{p.title}</span>
                                </div>
                              ))
                            )}
                          </div>

                          {/* Related tasks */}
                          <div className="space-y-1">
                            <span className="text-[7px] uppercase font-bold text-zinc-450 block">Tugas</span>
                            {relatedTaskList.length === 0 ? (
                              <span className="text-[9px] text-zinc-400 italic">Tidak ada tugas terkait</span>
                            ) : (
                              relatedTaskList.map(t => (
                                <div key={t.id} className="flex items-center gap-1 text-[9px] font-bold text-zinc-600 dark:text-zinc-350">
                                  <ListTodo className="w-3.5 h-3.5 text-zinc-400" />
                                  <span>{t.title}</span>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!isDone && (
                <button
                  onClick={() => {
                    setShowProgressModal(goal.id)
                    setProgressAmount("")
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-300 text-xs font-bold transition-all mt-2 active:scale-95 shadow-sm"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Update Progress</span>
                </button>
              )}
            </div>
          )
        })}
        {filteredGoals.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-10 text-zinc-450 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
            <AlertCircle className="w-8 h-8 text-zinc-350 mb-2" />
            <p className="text-xs">Tidak ada sasaran dalam kategori ini.</p>
          </div>
        )}
      </motion.div>

      {/* ADD GOAL MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Target (Goal)</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Kategori Goal</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as GoalCategory)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-850 dark:text-white outline-none"
                    >
                      <option value="FINANCIAL">Keuangan</option>
                      <option value="CAREER">Karier</option>
                      <option value="EDUCATION">Pendidikan</option>
                      <option value="PROJECT">Proyek</option>
                      <option value="LIFE">Gaya Hidup / Lainnya</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Warna Kartu</label>
                    <select
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-850 dark:text-white outline-none"
                    >
                      {colorOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Target</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: Dana Laptop Baru, Lulus Sertifikasi"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">
                    {newCategory === "FINANCIAL" ? "Target Nominal Rupiah" : "Target Nominal Progress (%)"}
                  </label>
                  <input
                    type="number"
                    value={newTargetAmount}
                    onChange={(e) => setNewTargetAmount(e.target.value)}
                    placeholder={newCategory === "FINANCIAL" ? "Contoh: 15000000" : "100"}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu (Opsional)</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-850 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl py-3 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddGoal}
                  disabled={!newName || !newTargetAmount}
                  className="flex-1 bg-violet-600 hover:bg-violet-505 disabled:bg-zinc-250 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
                >
                  Simpan Goal
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* UPDATE PROGRESS MODAL */}
      <AnimatePresence>
        {showProgressModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-zinc-900 dark:text-white">Tambah Capaian Progress</h3>
                <button
                  onClick={() => {
                    setShowProgressModal(null)
                    setProgressAmount("")
                  }}
                  className="text-xs font-bold text-zinc-455 hover:text-zinc-650"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nominal Tambahan</label>
                <input
                  type="number"
                  value={progressAmount}
                  onChange={(e) => setProgressAmount(e.target.value)}
                  placeholder={
                    goals.find((g) => g.id === showProgressModal)?.category === "FINANCIAL"
                      ? "Masukkan jumlah Rupiah..."
                      : "Masukkan persentase %..."
                  }
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowProgressModal(null)
                    setProgressAmount("")
                  }}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl py-3 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddProgress(showProgressModal)}
                  disabled={!progressAmount}
                  className="flex-1 bg-violet-600 hover:bg-violet-505 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
                >
                  Simpan Progress
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* AI ROADMAP GENERATOR MODAL */}
      <AnimatePresence>
        {showAIModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              variants={backdrop}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Roadmap Milestones Target
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-semibold">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Milestones AI Roadmap (Dapat Diedit):</span>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 1</label>
                    <input
                      type="text"
                      value={aiMilestone1}
                      onChange={(e) => setAiMilestone1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 2</label>
                    <input
                      type="text"
                      value={aiMilestone2}
                      onChange={(e) => setAiMilestone2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 3</label>
                    <input
                      type="text"
                      value={aiMilestone3}
                      onChange={(e) => setAiMilestone3(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
                    Mengapa Anda Merevisi Rencana Roadmap Ini? (Untuk AI Learning)
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: Saya ingin menyesuaikan tenggat waktu pencapaian..."
                    value={aiRevisionReason}
                    onChange={(e) => setAiRevisionReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3 text-xs">
                <button
                  onClick={() => setShowAIModal(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAIRoadmap}
                  className="flex-1 py-2.5 bg-violet-650 hover:bg-violet-600 text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan Roadmap &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
