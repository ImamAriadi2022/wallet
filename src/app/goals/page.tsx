"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatDate } from "@/lib/formatter"
import {
  Target, Heart, Monitor, Plane, Bike, Shield, Calendar, Plus, X, 
  TrendingUp, Briefcase, GraduationCap, Sparkles, CheckSquare, 
  ChevronDown, ChevronUp, Link2, ListTodo, FolderKanban, AlertCircle,
  Send, Edit2, Trophy, Copy, CheckCircle2, Upload
} from "lucide-react"
import { Goal, GoalCategory } from "@/types"
import GoalShareCard from "@/components/GoalShareCard"
import { toPng } from "html-to-image"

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

const compressAndSetImage = (file: File, callback: (base64: string) => void) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new globalThis.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 400;
      const MAX_HEIGHT = 400;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        callback(dataUrl);
      }
    };
    img.src = e.target?.result as string;
  };
  reader.readAsDataURL(file);
};

export default function GoalsPage() {
  const { 
    goals, addGoal, addGoalProgress, addGoalMilestone, toggleGoalMilestone,
    updateGoal, trips, wishlist, accounts,
    tasks, projects, addActivityLog, logAIFeedback, currentUser,
    verifyAIQuota, incrementAIUsage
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

  // Sync Form States
  const [newSyncType, setNewSyncType] = useState<"MANUAL" | "ACCOUNT" | "TRIP" | "WISHLIST">("MANUAL")
  const [newSyncId, setNewSyncId] = useState("")
  const [newMilestones, setNewMilestones] = useState<string[]>([])
  const [newFormMilestone, setNewFormMilestone] = useState("")

  // Milestone inline form state
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("")

  // Celebration & Sharing States
  const [celebratedGoal, setCelebratedGoal] = useState<Goal | null>(null)
  const [shareModalGoal, setShareModalGoal] = useState<Goal | null>(null)
  const [copiedShareLink, setCopiedShareLink] = useState(false)
  const [shareFormat, setShareFormat] = useState<"story" | "feed">("story")
  const [isDownloading, setIsDownloading] = useState(false)
  const [newImageUrl, setNewImageUrl] = useState("")
  const [newQuote, setNewQuote] = useState("")

  // Resolve Synced Goals Values
  console.log('[GOALS] Page mounted', { goalsCount: goals?.length, accountsCount: accounts?.length, tripsCount: trips?.length, wishlistCount: wishlist?.length })
  goals.forEach((goal, idx) => {
    if (!goal) console.log('[GOALS] Undefined goal in array', { index: idx })
  })
  const resolvedGoals = goals.filter((g): g is NonNullable<typeof g> => g != null).map((goal) => {
    let currentAmount = goal.currentAmount
    let targetAmount = goal.targetAmount

    if (goal.category === "FINANCIAL") {
      if (goal.syncType === "ACCOUNT" && goal.syncId) {
        const acc = accounts.find(a => a.id === goal.syncId)
        if (acc) {
          currentAmount = acc.balance
        }
      } else if (goal.syncType === "TRIP" && goal.syncId) {
        const trip = trips.find(t => t.id === goal.syncId)
        if (trip) {
          currentAmount = trip.savings || 0
        }
      } else if (goal.syncType === "WISHLIST" && goal.syncId) {
        const item = wishlist.find(w => w.id === goal.syncId)
        if (item) {
          targetAmount = item.estimatedPrice
          currentAmount = item.isPurchased ? item.estimatedPrice : (goal.currentAmount || 0)
        }
      }
    }

    return {
      ...goal,
      currentAmount,
      targetAmount
    }
  })

  // Filter logic
  const filteredGoals = resolvedGoals.filter((g) => {
    if (activeTab === "ALL") return true
    return g.category === activeTab
  })

  // Stats
  const financialGoals = resolvedGoals.filter((g) => !g.category || g.category === "FINANCIAL")
  const totalFinancialTarget = financialGoals.reduce((sum, g) => sum + g.targetAmount, 0)
  const totalFinancialCurrent = financialGoals.reduce((sum, g) => sum + g.currentAmount, 0)
  const overallFinancialProgress =
    totalFinancialTarget > 0 ? (totalFinancialCurrent / totalFinancialTarget) * 100 : 0

  const totalGoalsCount = resolvedGoals.length

  // Progress calculations
  const getProgressDetails = (goal: Goal) => {
    const isFinancial = !goal.category || goal.category === "FINANCIAL"
    
    let progress = 0
    if (goal.milestones && goal.milestones.length > 0) {
      if (isFinancial && goal.syncType) {
        progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
      } else {
        const completed = goal.milestones.filter(m => m.completed).length
        progress = (completed / goal.milestones.length) * 100
      }
    } else {
      if (isFinancial) {
        progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0
      } else {
        progress = 0
      }
    }

    const remaining = Math.max(0, goal.targetAmount - goal.currentAmount)

    return { isFinancial, progress, remaining }
  }

  const completedGoalsCount = resolvedGoals.filter((g) => {
    const { progress } = getProgressDetails(g)
    return progress >= 100
  }).length

  const handleGenerateAIMilestones = () => {
    if (!verifyAIQuota("goal_roadmap")) return

    incrementAIUsage("goal_roadmap")

    const name = newName.trim() || "Goal Baru"
    let recommended: string[] = []

    if (newCategory === "FINANCIAL") {
      recommended = [
        `Riset estimasi biaya total untuk "${name}"`,
        `Alokasikan tabungan mingguan & kurangi pengeluaran sekunder`,
        `Singkronisasi kas & capai target dana terkumpul 100%`
      ]
    } else if (newCategory === "CAREER") {
      recommended = [
        `Identifikasi keahlian utama & sertifikasi yang dibutuhkan untuk "${name}"`,
        `Perbarui CV, portofolio online, & profil LinkedIn`,
        `Bangun networking & lamar posisi / diskusikan promosi dengan atasan`
      ]
    } else if (newCategory === "EDUCATION") {
      recommended = [
        `Beli materi belajar & buat jadwal review harian untuk "${name}"`,
        `Latihan simulasi ujian / kerjakan tugas latihan berkala`,
        `Lulus ujian akhir / selesaikan target sertifikat kelulusan`
      ]
    } else if (newCategory === "PROJECT") {
      recommended = [
        `Rancang wireframe, spesifikasi fitur, & arsitektur "${name}"`,
        `Selesaikan coding fitur inti (MVP) & testing internal`,
        `Rilis versi v1.0 ke production & kumpulkan feedback pengguna`
      ]
    } else {
      recommended = [
        `Riset & buat rencana langkah konkret pertama untuk "${name}"`,
        `Evaluasi progres mingguan secara disiplin`,
        `Selesaikan seluruh rangkaian detail kegiatan target`
      ]
    }

    setNewMilestones(recommended)
  }

  const handleAddFormMilestone = () => {
    if (!newFormMilestone.trim()) return
    setNewMilestones([...newMilestones, newFormMilestone.trim()])
    setNewFormMilestone("")
  }

  const handleAddGoal = () => {
    if (!newName) return
    const selectedCategory = newCategory
    
    // Set target amount
    let targetAmount = Number(newTargetAmount) || 0
    if (selectedCategory === "FINANCIAL" && newSyncType === "WISHLIST" && newSyncId) {
      const item = wishlist.find(w => w.id === newSyncId)
      if (item) {
        targetAmount = item.estimatedPrice
      }
    }

    const createdGoal: Goal = {
      id: `goal-${Date.now()}`,
      name: newName,
      targetAmount,
      currentAmount: 0,
      deadline: newDeadline || undefined,
      icon: categoryIcons[selectedCategory] || "target",
      color: newColor,
      category: selectedCategory,
      milestones: newMilestones.map((title, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        title,
        completed: false
      })),
      syncType: selectedCategory === "FINANCIAL" && newSyncType !== "MANUAL" ? newSyncType : undefined,
      syncId: selectedCategory === "FINANCIAL" && newSyncType !== "MANUAL" ? newSyncId : undefined,
      relatedTasks: [],
      relatedProjects: [],
      imageUrl: newImageUrl || undefined,
      quote: newQuote || undefined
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
    setNewSyncType("MANUAL")
    setNewSyncId("")
    setNewMilestones([])
    setNewFormMilestone("")
    setNewImageUrl("")
    setNewQuote("")
    setShowAddModal(false)
  }

  const handleAddProgress = (goalId: string) => {
    if (!progressAmount) return
    const addVal = Number(progressAmount)

    const targetGoal = goals.find((g) => g.id === goalId)
    if (targetGoal) {
      const { progress: oldProgress } = getProgressDetails(targetGoal)
      addGoalProgress(goalId, addVal)

      const newCurrent = (targetGoal.currentAmount || 0) + addVal
      const newProgress = targetGoal.targetAmount > 0 ? (newCurrent / targetGoal.targetAmount) * 100 : 0

      if (oldProgress < 100 && newProgress >= 100) {
        setCelebratedGoal(targetGoal)
      }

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

  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const targetGoal = goals.find((g) => g.id === goalId)
    if (!targetGoal) return

    const { progress: oldProgress } = getProgressDetails(targetGoal)
    toggleGoalMilestone(goalId, milestoneId)

    const updatedMilestones = (targetGoal.milestones || []).map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    )
    const completed = updatedMilestones.filter((m) => m.completed).length
    const newProgress = updatedMilestones.length > 0 ? (completed / updatedMilestones.length) * 100 : 0

    if (oldProgress < 100 && newProgress >= 100) {
      setCelebratedGoal(targetGoal)
    }
  }

  const handleShareGoal = (goal: Goal) => {
    const sharePayload = {
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      category: goal.category,
      color: goal.color,
      deadline: goal.deadline,
      milestones: goal.milestones || [],
      username: currentUser?.username || "user_nexai",
      completedAt: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(`shared_goal_${goal.id}`, JSON.stringify(sharePayload))
    }
    setShareModalGoal(goal)
  }

  const getShareLink = (goal: Goal) => {
    if (typeof window === "undefined") return ""
    const origin = window.location.origin
    const payload = {
      id: goal.id,
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      category: goal.category,
      color: goal.color,
      deadline: goal.deadline,
      milestones: goal.milestones || [],
      username: currentUser?.username || "user_nexai"
    }
    const base64Data = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    return `${origin}/goals/share?id=${goal.id}&by=${currentUser?.username || "user"}&data=${base64Data}`
  }

  const handleDownloadStory = async (goal: Goal) => {
    const element = document.getElementById(`export-story-${goal.id}`)
    if (!element) return

    setIsDownloading(true)
    try {
      const dataUrl = await toPng(element, {
        width: 1080,
        height: 1920,
        pixelRatio: 1
      })
      const link = document.createElement("a")
      link.download = `Story_${goal.name.replace(/\s+/g, "_")}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error("Failed to export Story image", error)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDownloadFeed = async (goal: Goal) => {
    const element = document.getElementById(`export-feed-${goal.id}`)
    if (!element) return

    setIsDownloading(true)
    try {
      const dataUrl = await toPng(element, {
        width: 1080,
        height: 1350,
        pixelRatio: 1
      })
      const link = document.createElement("a")
      link.download = `Feed_${goal.name.replace(/\s+/g, "_")}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error("Failed to export Feed image", error)
    } finally {
      setIsDownloading(false)
    }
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
    if (!verifyAIQuota("goal_roadmap")) return

    incrementAIUsage("goal_roadmap")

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
            Goals
          </h2>
          <p className="text-zinc-550 dark:text-zinc-400 mt-1 text-xs font-semibold">
            Lacak sasaran keuangan, karier, akademis, dan pencapaian proyek Anda dengan milestones terintegrasi.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-extrabold active:scale-95 transition-all w-fit"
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
          { id: "CAREER", label: `Karier (${resolvedGoals.filter((g) => g.category === "CAREER").length})` },
          { id: "EDUCATION", label: `Pendidikan (${resolvedGoals.filter((g) => g.category === "EDUCATION").length})` },
          { id: "PROJECT", label: `Proyek (${resolvedGoals.filter((g) => g.category === "PROJECT").length})` },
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
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                    className="flex-1 py-1 text-[9px] font-black uppercase text-zinc-500 dark:text-zinc-400 hover:text-violet-500 flex items-center justify-center gap-1 transition-all"
                  >
                    <span>Milestones &amp; Hubungan ({ (goal.milestones || []).length })</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {isDone && (
                    <button
                      onClick={() => handleShareGoal(goal)}
                      className="px-3 py-1 text-[9px] font-black uppercase bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-405 border border-emerald-500/20 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
                      <span>Pamerkan</span>
                    </button>
                  )}
                </div>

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
                            <div key={m.id} className="flex items-center justify-between gap-2 group">
                              <label
                                className="flex items-center gap-2 text-[10px] font-semibold text-zinc-650 dark:text-zinc-350 cursor-pointer flex-1"
                              >
                                <input
                                  type="checkbox"
                                  checked={m.completed}
                                  onChange={() => handleToggleMilestone(goal.id, m.id)}
                                  className="rounded text-violet-600 focus:ring-violet-500 w-3.5 h-3.5 border-zinc-300 dark:border-zinc-800"
                                />
                                <span className={m.completed ? "line-through text-zinc-450" : ""}>{m.title}</span>
                              </label>
                              <button
                                onClick={() => {
                                  const updatedM = (goal.milestones || []).filter(item => item.id !== m.id)
                                  updateGoal(goal.id, { milestones: updatedM })
                                }}
                                className="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 cursor-pointer animate-fade-in"
                                title="Hapus Milestone"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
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

                      {/* 2. Sinkronisasi Sumber Dana (Khusus Financial) */}
                      {isFinancial && (
                        <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2 text-[10px]">
                          <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                            <Link2 className="w-3 h-3 text-violet-500" /> Sinkronisasi Sumber Dana
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[7px] uppercase font-bold text-zinc-450 block mb-0.5">Tipe</label>
                              <select
                                value={goal.syncType || "MANUAL"}
                                onChange={(e) => {
                                  const sType = e.target.value as Goal["syncType"] | "MANUAL"
                                  updateGoal(goal.id, { syncType: sType === "MANUAL" ? undefined : sType, syncId: undefined })
                                }}
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white"
                              >
                                <option value="MANUAL">Manual (Tidak Sinkron)</option>
                                <option value="ACCOUNT">Tabungan (Rekening)</option>
                                <option value="TRIP">Rencana Travel (Trip)</option>
                                <option value="WISHLIST">Wishlist (Barang Impian)</option>
                              </select>
                            </div>
                            {goal.syncType && (
                              <div>
                                <label className="text-[7px] uppercase font-bold text-zinc-450 block mb-0.5">Sumber</label>
                                <select
                                  value={goal.syncId || ""}
                                  onChange={(e) => {
                                    const sId = e.target.value
                                    let targetAmount = goal.targetAmount
                                    if (goal.syncType === "WISHLIST" && sId) {
                                      const item = wishlist.find(w => w.id === sId)
                                      if (item) targetAmount = item.estimatedPrice
                                    }
                                    updateGoal(goal.id, { syncId: sId, targetAmount })
                                  }}
                                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white"
                                >
                                  <option value="">Pilih Sumber...</option>
                                  {goal.syncType === "ACCOUNT" && (() => { if (typeof console !== 'undefined') console.log('[RENDER] Goals account dropdown', { count: accounts.length }); return null })()}
                                  {goal.syncType === "ACCOUNT" && accounts.map((a, idx) => {
                                    if (typeof console !== 'undefined') console.log('[RENDER] GoalSyncAccount', { index: idx, id: a?.id, name: a?.name, balance: a?.balance })
                                    return <option key={a?.id || idx} value={a?.id || ''}>{a?.name || '—'} ({formatCurrency(a?.balance || 0)})</option>
                                  })}
                                  {goal.syncType === "TRIP" && trips.map((t, idx) => {
                                    if (typeof console !== 'undefined') console.log('[RENDER] GoalSyncTrip', { index: idx, id: t?.id, name: t?.name, savings: t?.savings })
                                    return <option key={t?.id || idx} value={t?.id || ''}>{t?.name || '—'} ({formatCurrency(t?.savings || 0)})</option>
                                  })}
                                  {goal.syncType === "WISHLIST" && wishlist.map((w, idx) => {
                                    if (typeof console !== 'undefined') console.log('[RENDER] GoalSyncWishlist', { index: idx, id: w?.id, name: w?.name, estPrice: w?.estimatedPrice })
                                    return <option key={w?.id || idx} value={w?.id || ''}>{w?.name || '—'} ({formatCurrency(w?.estimatedPrice || 0)})</option>
                                  })}
                                </select>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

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

                      {/* 3. Dokumentasi Perjuangan & Quote Editor */}
                      <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-3">
                        <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                          <Edit2 className="w-3 h-3 text-amber-500" /> Edit Cerita &amp; Foto Perjuangan
                        </span>
                        
                        <div className="space-y-2 text-[10px]">
                          {/* Image Upload instead of URL input */}
                          <div className="space-y-1">
                            <label className="text-[7px] uppercase font-bold text-zinc-450 block">Foto Dokumentasi Perjuangan</label>
                            <div className="flex items-center gap-2">
                              {goal.imageUrl ? (
                                <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 flex-shrink-0">
                                  <img src={goal.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                                  <button
                                    type="button"
                                    onClick={() => updateGoal(goal.id, { imageUrl: "" })}
                                    className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[8px] font-bold transition-colors cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              ) : (
                                <label className="w-10 h-10 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                                  <Upload className="w-3.5 h-3.5" />
                                  <span className="text-[6px] font-bold mt-0.5">Upload</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0]
                                      if (file) {
                                        compressAndSetImage(file, (base64) => {
                                          updateGoal(goal.id, { imageUrl: base64 })
                                        })
                                      }
                                    }}
                                    className="hidden"
                                  />
                                </label>
                              )}

                              <div className="flex-1">
                                <div className="text-[8px] text-zinc-455 dark:text-zinc-500 font-semibold">
                                  Upload dari perangkat Anda (format JPEG/PNG).
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Quote input */}
                          <div className="space-y-1">
                            <label className="text-[7px] uppercase font-bold text-zinc-450 block">Kata-kata Motivasi / Catatan</label>
                            <textarea
                              value={goal.quote || ""}
                              onChange={(e) => updateGoal(goal.id, { quote: e.target.value })}
                              placeholder="Tulis kutipan pembakar semangat Anda..."
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white min-h-[50px] resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!isDone && isFinancial && (!goal.milestones || goal.milestones.length === 0) && !goal.syncType && (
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
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Kategori Goal</label>
                    <select
                      value={newCategory}
                      onChange={(e) => {
                        const val = e.target.value as GoalCategory
                        setNewCategory(val)
                        setNewSyncType("MANUAL")
                        setNewSyncId("")
                      }}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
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
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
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
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-855 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>

                {newCategory === "FINANCIAL" && (
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-wider text-zinc-450 block">Sinkronisasi Keuangan</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-zinc-400">Tipe Sinkronisasi</span>
                        <select
                          value={newSyncType}
                          onChange={(e) => {
                            setNewSyncType(e.target.value as "MANUAL" | "ACCOUNT" | "TRIP" | "WISHLIST")
                            setNewSyncId("")
                          }}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-855 dark:text-white outline-none"
                        >
                          <option value="MANUAL">Manual (Tidak Sinkron)</option>
                          <option value="ACCOUNT">Tabungan (Rekening)</option>
                          <option value="TRIP">Rencana Travel (Trip)</option>
                          <option value="WISHLIST">Wishlist (Barang Impian)</option>
                        </select>
                      </div>

                      {newSyncType !== "MANUAL" && (
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-bold text-zinc-400">Pilih Sumber</span>
                          <select
                            value={newSyncId}
                            onChange={(e) => {
                              const val = e.target.value
                              setNewSyncId(val)
                              if (newSyncType === "WISHLIST") {
                                const item = wishlist.find(w => w.id === val)
                                if (item) {
                                  setNewTargetAmount(String(item.estimatedPrice))
                                  if (!newName) setNewName(item.name)
                                }
                              }
                            }}
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-855 dark:text-white outline-none"
                          >
                            <option value="">Pilih...</option>
                            {newSyncType === "ACCOUNT" && (() => { if (typeof console !== 'undefined') console.log('[RENDER] NewGoal account dropdown', { count: accounts.length }); return null })()}
                            {newSyncType === "ACCOUNT" && accounts.map((a, idx) => {
                              if (typeof console !== 'undefined') console.log('[RENDER] NewGoalAccount', { index: idx, id: a?.id, name: a?.name, balance: a?.balance })
                              return <option key={a?.id || idx} value={a?.id || ''}>{a?.name || '—'} ({formatCurrency(a?.balance || 0)})</option>
                            })}
                            {newSyncType === "TRIP" && trips.map((t, idx) => {
                              if (typeof console !== 'undefined') console.log('[RENDER] NewGoalTrip', { index: idx, id: t?.id, name: t?.name, savings: t?.savings })
                              return <option key={t?.id || idx} value={t?.id || ''}>{t?.name || '—'} ({formatCurrency(t?.savings || 0)})</option>
                            })}
                            {newSyncType === "WISHLIST" && wishlist.map((w, idx) => {
                              if (typeof console !== 'undefined') console.log('[RENDER] NewGoalWishlist', { index: idx, id: w?.id, name: w?.name, estPrice: w?.estimatedPrice })
                              return <option key={w?.id || idx} value={w?.id || ''}>{w?.name || '—'} ({formatCurrency(w?.estimatedPrice || 0)})</option>
                            })}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">
                    {newCategory === "FINANCIAL" ? "Target Nominal Rupiah" : "Target Nominal Progress (%)"}
                  </label>
                  <input
                    type="number"
                    value={newTargetAmount}
                    onChange={(e) => setNewTargetAmount(e.target.value)}
                    disabled={newCategory === "FINANCIAL" && newSyncType === "WISHLIST"}
                    placeholder={newCategory === "FINANCIAL" ? "Contoh: 15000000" : "100"}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-855 dark:text-white placeholder-zinc-400 outline-none disabled:opacity-50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu (Opsional)</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                  />
                </div>

                {/* 3. Image Upload & Motivational Quote fields */}
                <div className="space-y-1.5 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450 block">Foto Dokumentasi Perjuangan (Opsional)</label>
                  
                  <div className="flex items-center gap-3">
                    {newImageUrl ? (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-955 flex-shrink-0">
                        <img src={newImageUrl} className="w-full h-full object-cover" alt="Preview" />
                        <button
                          type="button"
                          onClick={() => setNewImageUrl("")}
                          className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <label className="w-16 h-16 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                        <Upload className="w-4 h-4" />
                        <span className="text-[8px] font-bold mt-1">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              compressAndSetImage(file, setNewImageUrl)
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    )}
                                        <div className="flex-1">
                      <div className="text-[9px] text-zinc-455 dark:text-zinc-500 font-semibold leading-relaxed">
                        Upload foto perjuangan Anda (format JPEG/PNG, otomatis dikompres).
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450 block">Kata-kata Motivasi (Opsional)</label>
                  <textarea
                    value={newQuote}
                    onChange={(e) => setNewQuote(e.target.value)}
                    placeholder="Tulis kutipan pembakar semangat Anda..."
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none min-h-[60px] resize-none"
                  />
                </div>

                {/* Milestones / Details Section */}
                <div className="p-3 bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-wider text-zinc-450">Detail Sasaran (Milestones)</label>
                    <button
                      type="button"
                      onClick={handleGenerateAIMilestones}
                      className="text-[9px] font-black text-violet-650 dark:text-violet-400 hover:text-violet-500 flex items-center gap-0.5 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Rekomendasi AI</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFormMilestone}
                      onChange={(e) => setNewFormMilestone(e.target.value)}
                      placeholder="Tambah detail target..."
                      className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-white outline-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleAddFormMilestone()
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddFormMilestone}
                      className="nx-btn-primary-solid text-white rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer"
                    >
                      Tambah
                    </button>
                  </div>

                  {newMilestones.length > 0 && (
                    <div className="space-y-1.5 pt-1.5 max-h-36 overflow-y-auto pr-1">
                      {newMilestones.map((m, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 p-2 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80">
                          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-305">{m}</span>
                          <button
                            type="button"
                            onClick={() => setNewMilestones(newMilestones.filter((_, i) => i !== idx))}
                            className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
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
                  disabled={!newName || (newCategory === "FINANCIAL" && newSyncType !== "WISHLIST" && !newTargetAmount)}
                  className="flex-1 nx-btn-primary-solid disabled:bg-zinc-250 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md cursor-pointer"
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
                  className="flex-1 nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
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
                  className="flex-1 py-2.5 nx-btn-primary-solid text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan Roadmap &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* CELEBRATION MODAL */}
        {celebratedGoal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {/* Confetti Particles Simulation */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 200, 
                    y: typeof window !== 'undefined' ? window.innerHeight + 50 : 600, 
                    scale: Math.random() * 0.6 + 0.4,
                    rotate: 0,
                    opacity: 1 
                  }}
                  animate={{ 
                    x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 400),
                    y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight / 2 : 200) - 100,
                    rotate: Math.random() * 360 * 3,
                    opacity: [1, 1, 0]
                  }}
                  transition={{ 
                    duration: Math.random() * 2 + 2, 
                    ease: "easeOut",
                    repeat: Infinity,
                    repeatType: "loop"
                  }}
                  className="absolute w-3.5 h-3.5 rounded-full"
                  style={{
                    backgroundColor: ["#f43f5e", "#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"][i % 6]
                  }}
                />
              ))}
            </div>

            <motion.div 
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="bg-zinc-900 border border-zinc-800 w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden space-y-6"
            >
              <div 
                className="absolute inset-x-0 top-0 h-40 opacity-20 blur-3xl pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${celebratedGoal.color || "#8b5cf6"} 0%, transparent 70%)`
                }}
              />
              
              <div className="relative z-10 flex flex-col items-center gap-3">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg animate-bounce"
                  style={{
                    backgroundColor: `${celebratedGoal.color || "#7c3aed"}15`,
                    color: celebratedGoal.color || "#7c3aed",
                    borderColor: `${celebratedGoal.color || "#7c3aed"}30`,
                  }}
                >
                  <Trophy className="w-8 h-8" />
                </div>
                
                <h3 className="text-xl font-black text-white tracking-tight uppercase">Sasaran Tercapai! 🏆</h3>
                <p className="text-xs text-zinc-450 font-bold max-w-xs">
                  Selamat! Anda telah bekerja keras dan berhasil menyelesaikan seluruh target langkah untuk:
                </p>
                <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl py-3 px-4 font-black text-sm text-white w-full max-w-[280px]">
                  {celebratedGoal.name}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => {
                    const goalToShare = celebratedGoal
                    setCelebratedGoal(null)
                    handleShareGoal(goalToShare)
                  }}
                  className="w-full py-3 nx-btn-primary nx-btn-primary-glow text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span>Pamerkan Keberhasilan</span>
                </button>
                <button
                  onClick={() => setCelebratedGoal(null)}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-750 text-zinc-400 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Simpan & Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {/* SHARING MODAL */}
        {shareModalGoal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-3xl rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
                <h3 className="text-xs font-black uppercase text-zinc-400 dark:text-zinc-550 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-violet-550" /> Social Share Generator
                </h3>
                <button
                  onClick={() => {
                    setShareModalGoal(null)
                    setCopiedShareLink(false)
                  }}
                  className="text-xs font-bold text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
                >
                  Tutup
                </button>
              </div>

              {/* Grid Layout for Preview on Left, Customizer on Right */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Left Column: Card Format & Preview */}
                <div className="md:col-span-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Format Toggle Tabs */}
                    <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-2xl gap-1">
                      <button
                        onClick={() => setShareFormat("story")}
                        className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                          shareFormat === "story"
                            ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                            : "text-zinc-455 hover:text-zinc-655 dark:hover:text-zinc-350"
                        }`}
                      >
                        Format Story (9:16)
                      </button>
                      <button
                        onClick={() => setShareFormat("feed")}
                        className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                          shareFormat === "feed"
                            ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                            : "text-zinc-455 hover:text-zinc-655 dark:hover:text-zinc-350"
                        }`}
                      >
                        Format Feed (4:5)
                      </button>
                    </div>

                    {/* Preview Area */}
                    <div className="flex justify-center items-center py-4 bg-zinc-50 dark:bg-zinc-955/40 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/40">
                      <div 
                        className={`relative shadow-lg border border-zinc-200 dark:border-zinc-850 rounded-2xl overflow-hidden transition-all duration-300 ${
                          shareFormat === "story" ? "w-[170px] aspect-[9/16]" : "w-[170px] aspect-[4/5]"
                        }`}
                      >
                        <GoalShareCard
                          goalName={shareModalGoal.name}
                          category={shareModalGoal.category || "FINANCIAL"}
                          targetAmount={shareModalGoal.targetAmount}
                          currentAmount={shareModalGoal.currentAmount}
                          percentage={getProgressDetails(shareModalGoal).progress}
                          color={shareModalGoal.color}
                          mode={shareFormat}
                          imageUrl={shareModalGoal.imageUrl}
                          quote={shareModalGoal.quote}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions buttons under preview */}
                  <div className="grid grid-cols-1 gap-2 pt-2">
                    <button
                      onClick={() => shareFormat === "story" ? handleDownloadStory(shareModalGoal) : handleDownloadFeed(shareModalGoal)}
                      disabled={isDownloading}
                      className="w-full py-2.5 nx-btn-primary nx-btn-primary-glow disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:scale-[1.01] active:scale-[0.99] transition-all"
                    >
                      {isDownloading ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      )}
                      <span>{isDownloading ? "Mengunduh..." : `Unduh Gambar`}</span>
                    </button>
                    
                    <button
                      onClick={() => {
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(getShareLink(shareModalGoal))
                          setCopiedShareLink(true)
                          setTimeout(() => setCopiedShareLink(false), 2000)
                        }
                      }}
                      className="w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-800 dark:text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedShareLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedShareLink ? "Link Disalin!" : "Salin Link Target"}</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Customizer Form */}
                <div className="md:col-span-7 space-y-4 border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      Kustomisasi Tampilan Card
                    </h4>

                    {/* Custom Quote field */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500 block">
                        Kata-kata Motivasi
                      </label>
                      <textarea
                        value={shareModalGoal.quote || ""}
                        onChange={(e) => {
                          const val = e.target.value
                          const updatedGoal = { ...shareModalGoal, quote: val }
                          setShareModalGoal(updatedGoal)
                          updateGoal(shareModalGoal.id, { quote: val })
                          
                          // Also sync to localStorage
                          const sharePayload = {
                            id: updatedGoal.id,
                            name: updatedGoal.name,
                            targetAmount: updatedGoal.targetAmount,
                            currentAmount: updatedGoal.currentAmount,
                            category: updatedGoal.category,
                            color: updatedGoal.color,
                            deadline: updatedGoal.deadline,
                            milestones: updatedGoal.milestones || [],
                            username: currentUser?.username || "user_nexai",
                            imageUrl: updatedGoal.imageUrl,
                            quote: val,
                            completedAt: new Date().toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric"
                            })
                          }
                          if (typeof window !== "undefined") {
                            localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
                          }
                        }}
                        placeholder="Disiplin hari ini adalah kebebasan di masa depan..."
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-white outline-none min-h-[90px] resize-none"
                      />
                    </div>

                    {/* Image Upload Input */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500 block">
                        Foto Perjuangan (Opsional)
                      </label>
                      
                      <div className="flex items-center gap-3">
                        {shareModalGoal.imageUrl ? (
                          <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-955 flex-shrink-0">
                            <img src={shareModalGoal.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                            <button
                              type="button"
                              onClick={() => {
                                const updatedGoal = { ...shareModalGoal, imageUrl: "" }
                                setShareModalGoal(updatedGoal)
                                updateGoal(shareModalGoal.id, { imageUrl: "" })

                                // Also sync to localStorage
                                const sharePayload = {
                                  id: updatedGoal.id,
                                  name: updatedGoal.name,
                                  targetAmount: updatedGoal.targetAmount,
                                  currentAmount: updatedGoal.currentAmount,
                                  category: updatedGoal.category,
                                  color: updatedGoal.color,
                                  deadline: updatedGoal.deadline,
                                  milestones: updatedGoal.milestones || [],
                                  username: currentUser?.username || "user_nexai",
                                  imageUrl: "",
                                  quote: updatedGoal.quote,
                                  completedAt: new Date().toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric"
                                  })
                                }
                                if (typeof window !== "undefined") {
                                  localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
                                }
                              }}
                              className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[9px] font-bold transition-colors cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        ) : (
                          <label className="w-14 h-14 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                            <Upload className="w-4 h-4" />
                            <span className="text-[7px] font-bold mt-0.5">Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) {
                                  compressAndSetImage(file, (base64) => {
                                    const updatedGoal = { ...shareModalGoal, imageUrl: base64 }
                                    setShareModalGoal(updatedGoal)
                                    updateGoal(shareModalGoal.id, { imageUrl: base64 })

                                    // Also sync to localStorage
                                    const sharePayload = {
                                      id: updatedGoal.id,
                                      name: updatedGoal.name,
                                      targetAmount: updatedGoal.targetAmount,
                                      currentAmount: updatedGoal.currentAmount,
                                      category: updatedGoal.category,
                                      color: updatedGoal.color,
                                      deadline: updatedGoal.deadline,
                                      milestones: updatedGoal.milestones || [],
                                      username: currentUser?.username || "user_nexai",
                                      imageUrl: base64,
                                      quote: updatedGoal.quote,
                                      completedAt: new Date().toLocaleDateString("id-ID", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric"
                                      })
                                    }
                                    if (typeof window !== "undefined") {
                                      localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
                                    }
                                  })
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        )}

                        <div className="flex-1">
                          <div className="text-[8px] text-zinc-455 dark:text-zinc-500 font-semibold leading-normal">
                            Pilih file gambar dari penyimpanan perangkat Anda (JPEG/PNG).
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Information Instructions */}
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-[9px] leading-relaxed text-zinc-500 dark:text-zinc-400 font-semibold mt-4">
                    💡 <span className="text-zinc-800 dark:text-white font-bold">Instan & Sinkron:</span> Setiap perubahan detail visual (quote / foto) akan disimpan ke database Anda dan secara instan memperbarui tampilan kartu serta link publik!
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Off-screen Export Containers */}
        {shareModalGoal && (
          <div className="fixed top-[-9999px] left-[-9999px] overflow-hidden" style={{ width: "1080px", height: "1920px" }}>
            <div id={`export-story-${shareModalGoal.id}`} style={{ width: "1080px", height: "1920px" }}>
              <GoalShareCard
                goalName={shareModalGoal.name}
                category={shareModalGoal.category || "FINANCIAL"}
                targetAmount={shareModalGoal.targetAmount}
                currentAmount={shareModalGoal.currentAmount}
                percentage={getProgressDetails(shareModalGoal).progress}
                color={shareModalGoal.color}
                mode="story"
                imageUrl={shareModalGoal.imageUrl}
                quote={shareModalGoal.quote}
                isExport
              />
            </div>
            <div id={`export-feed-${shareModalGoal.id}`} style={{ width: "1080px", height: "1350px" }}>
              <GoalShareCard
                goalName={shareModalGoal.name}
                category={shareModalGoal.category || "FINANCIAL"}
                targetAmount={shareModalGoal.targetAmount}
                currentAmount={shareModalGoal.currentAmount}
                percentage={getProgressDetails(shareModalGoal).progress}
                color={shareModalGoal.color}
                mode="feed"
                imageUrl={shareModalGoal.imageUrl}
                quote={shareModalGoal.quote}
                isExport
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
