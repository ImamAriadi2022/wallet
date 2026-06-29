"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"

import { Target, Plus } from "lucide-react"
import { Goal, GoalCategory } from "@/types"
import GoalShareCard from "@/components/GoalShareCard"
import { toPng } from "html-to-image"

import GoalCard from "./components/GoalCard"
import GoalForm from "./components/GoalForm"
import GoalFilters from "./components/GoalFilters"
import GoalStats from "./components/GoalStats"
import GoalEmptyState from "./components/GoalEmptyState"
import GoalAIPanel from "./components/GoalAIPanel"
import GoalCelebration from "./components/GoalCelebration"
import GoalShareDialog from "./components/GoalShareDialog"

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

export default function GoalsView() {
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
  const [newCategory, setNewCategory] = useState<GoalCategory>("FINANCE")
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
    let currentValue = goal.currentValue
    let targetValue = goal.targetValue

    if (goal.category === "FINANCE") {
      if (goal.syncType === "ACCOUNT" && goal.syncId) {
        const acc = accounts.find(a => a.id === goal.syncId)
        if (acc) {
          currentValue = acc.balance
        }
      } else if (goal.syncType === "TRIP" && goal.syncId) {
        const trip = trips.find(t => t.id === goal.syncId)
        if (trip) {
          currentValue = trip.savedAmount || 0
        }
      } else if (goal.syncType === "WISHLIST" && goal.syncId) {
        const item = wishlist.find(w => w.id === goal.syncId)
        if (item) {
          targetValue = item.targetPrice
          currentValue = item.status === 'PURCHASED' ? item.targetPrice : (goal.currentValue || 0)
        }
      }
    }

    return {
      ...goal,
      currentValue,
      targetValue
    }
  })

  // Filter logic
  const filteredGoals = resolvedGoals.filter((g) => {
    if (activeTab === "ALL") return true
    return g.category === activeTab
  })

  // Stats
  const financialGoals = resolvedGoals.filter((g) => !g.category || g.category === "FINANCE")
  const totalFinancialTarget = financialGoals.reduce((sum, g) => sum + g.targetValue, 0)
  const totalFinancialCurrent = financialGoals.reduce((sum, g) => sum + g.currentValue, 0)
  const overallFinancialProgress =
    totalFinancialTarget > 0 ? (totalFinancialCurrent / totalFinancialTarget) * 100 : 0

  const totalGoalsCount = resolvedGoals.length

  // Progress calculations
  const getProgressDetails = (goal: Goal) => {
    const isFinancial = !goal.category || goal.category === "FINANCE"
    
    let progress = 0
    if (goal.milestones && goal.milestones.length > 0) {
      if (isFinancial && goal.syncType) {
        progress = goal.targetValue > 0 ? (goal.currentValue / goal.targetValue) * 100 : 0
      } else {
        const completed = goal.milestones.filter(m => m.isCompleted).length
        progress = (completed / goal.milestones.length) * 100
      }
    } else {
      if (isFinancial) {
        progress = goal.targetValue > 0 ? (goal.currentValue / goal.targetValue) * 100 : 0
      } else {
        progress = 0
      }
    }

    const remaining = goal.targetValue - goal.currentValue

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

    if (newCategory === "FINANCE") {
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
    let targetValue = Number(newTargetAmount) || 0
    if (selectedCategory === "FINANCE" && newSyncType === "WISHLIST" && newSyncId) {
      const item = wishlist.find(w => w.id === newSyncId)
      if (item) {
        targetValue = item.targetPrice
      }
    }

    const createdGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: newName,
      targetValue,
      currentValue: 0,
      targetDate: newDeadline || undefined,
      icon: categoryIcons[selectedCategory] || "target",
      color: newColor,
      category: selectedCategory,
      milestones: newMilestones.map((title, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        title,
        isCompleted: false,
        order: idx
      })),
      syncType: selectedCategory === "FINANCE" && newSyncType !== "MANUAL" ? newSyncType : undefined,
      syncId: selectedCategory === "FINANCE" && newSyncType !== "MANUAL" ? newSyncId : undefined,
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
    setNewCategory("FINANCE")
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

      const newCurrent = (targetGoal.currentValue || 0) + addVal
      const newProgress = targetGoal.targetValue > 0 ? (newCurrent / targetGoal.targetValue) * 100 : 0

      if (oldProgress < 100 && newProgress >= 100) {
        setCelebratedGoal(targetGoal)
      }

      addActivityLog({
        id: `act-${Date.now()}`,
        type: "FINANCE",
        title: "Progress Goal Diperbarui",
        description: `Menambahkan progress sebesar ${progressAmount}${
          targetGoal.category === "FINANCE" ? " Rupiah" : "%"
        } pada target '${targetGoal.title}'.`,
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
      m.id === milestoneId ? { ...m, isCompleted: !m.isCompleted } : m
    )
    const completed = updatedMilestones.filter((m) => m.isCompleted).length
    const newProgress = updatedMilestones.length > 0 ? (completed / updatedMilestones.length) * 100 : 0

    if (oldProgress < 100 && newProgress >= 100) {
      setCelebratedGoal(targetGoal)
    }
  }

  const handleShareGoal = (goal: Goal) => {
    const sharePayload = {
      id: goal.id,
      name: goal.title,
      targetAmount: goal.targetValue,
      currentAmount: goal.currentValue,
      category: goal.category,
      color: goal.color,
      deadline: goal.targetDate,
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
    void apiClient.post("/api/public-shares", {
      resourceType: "GOAL",
      resourceId: goal.id,
      title: goal.title,
      owner: currentUser?.username || "user_nexai",
      shareUrl: getShareLink(goal),
      payload: sharePayload,
    })
    setShareModalGoal(goal)
  }

  const getShareLink = (goal: Goal) => {
    if (typeof window === "undefined") return ""
    const origin = window.location.origin
    const payload = {
      id: goal.id,
      name: goal.title,
      targetAmount: goal.targetValue,
      currentAmount: goal.currentValue,
      category: goal.category,
      color: goal.color,
      deadline: goal.targetDate,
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
      link.download = `Story_${goal.title.replace(/\s+/g, "_")}.png`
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
      link.download = `Feed_${goal.title.replace(/\s+/g, "_")}.png`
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
  const handleTriggerAIRoadmap = (goalId: string) => {
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return
    if (!verifyAIQuota("goal_roadmap")) return

    incrementAIUsage("goal_roadmap")

    const defaultMilestones = [
      `Tahap 1: Analisis kebutuhan & riset dasar untuk pencapaian target "${goal.title}"`,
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

  const handleDeleteMilestone = (goalId: string, milestoneId: string) => {
    const targetGoal = resolvedGoals.find(g => g.id === goalId)
    if (!targetGoal) return
    const updatedM = (targetGoal.milestones || []).filter(item => item.id !== milestoneId)
    updateGoal(goalId, { milestones: updatedM })
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120 } }
  }

  const categoryIcons: Record<GoalCategory, string> = {
    FINANCE: "heart",
    CAREER: "briefcase",
    EDUCATION: "graduation",
    TRAVEL: "plane",
    HEALTH: "shield",
    PROJECT: "monitor",
    PERSONAL: "target",
    OTHER: "target"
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
      <GoalFilters
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalGoalsCount={totalGoalsCount}
        financialGoalsCount={financialGoals.length}
        careerGoalsCount={resolvedGoals.filter((g) => g.category === "CAREER").length}
        educationGoalsCount={resolvedGoals.filter((g) => g.category === "EDUCATION").length}
        projectGoalsCount={resolvedGoals.filter((g) => g.category === "PROJECT").length}
        itemVariants={itemVariants}
      />

      {/* SUMMARY OVERVIEW */}
      <GoalStats
        totalFinancialCurrent={totalFinancialCurrent}
        totalFinancialTarget={totalFinancialTarget}
        overallFinancialProgress={overallFinancialProgress}
        completedGoalsCount={completedGoalsCount}
        totalGoalsCount={totalGoalsCount}
        itemVariants={itemVariants}
      />

      {/* GOALS CARDS GRID */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGoals.map((goal) => {
          const { isFinancial, progress, remaining } = getProgressDetails(goal)
          const isDone = progress >= 100
          const isExpanded = expandedGoalId === goal.id

          const relatedProjList = projects.filter(p => goal.relatedProjects?.includes(p.id) || p.name.toLowerCase().includes(goal.title.toLowerCase().split(" ")[0]))
          const relatedTaskList = tasks.filter(t => goal.relatedTasks?.includes(t.id) || t.title.toLowerCase().includes(goal.title.toLowerCase().split(" ")[0]))

          return (
            <GoalCard
              key={goal.id}
              goal={goal}
              isExpanded={isExpanded}
              isFinancial={isFinancial}
              progress={progress}
              remaining={remaining}
              isDone={isDone}
              relatedProjList={relatedProjList}
              relatedTaskList={relatedTaskList}
              onToggleExpand={() => setExpandedGoalId(isExpanded ? null : goal.id)}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onDeleteMilestone={handleDeleteMilestone}
              onTriggerAIRoadmap={handleTriggerAIRoadmap}
              onShareGoal={handleShareGoal}
              onUpdateGoal={updateGoal}
              onCompressAndSetImage={compressAndSetImage}
              newMilestoneTitle={newMilestoneTitle}
              setNewMilestoneTitle={setNewMilestoneTitle}
              showProgressModal={showProgressModal}
              setShowProgressModal={setShowProgressModal}
              progressAmount={progressAmount}
              setProgressAmount={setProgressAmount}
              accounts={accounts}
              trips={trips}
              wishlist={wishlist}
            />
          )
        })}
        {filteredGoals.length === 0 && <GoalEmptyState />}
      </motion.div>

      {/* ADD GOAL MODAL */}
      <GoalForm
        showAddModal={showAddModal}
        setShowAddModal={setShowAddModal}
        newName={newName}
        setNewName={setNewName}
        newTargetAmount={newTargetAmount}
        setNewTargetAmount={setNewTargetAmount}
        newDeadline={newDeadline}
        setNewDeadline={setNewDeadline}
        newColor={newColor}
        setNewColor={setNewColor}
        newCategory={newCategory}
        setNewCategory={setNewCategory}
        newSyncType={newSyncType}
        setNewSyncType={setNewSyncType}
        newSyncId={newSyncId}
        setNewSyncId={setNewSyncId}
        newMilestones={newMilestones}
        setNewMilestones={setNewMilestones}
        newFormMilestone={newFormMilestone}
        setNewFormMilestone={setNewFormMilestone}
        newImageUrl={newImageUrl}
        setNewImageUrl={setNewImageUrl}
        newQuote={newQuote}
        setNewQuote={setNewQuote}
        onAddGoal={handleAddGoal}
        onGenerateAIMilestones={handleGenerateAIMilestones}
        onAddFormMilestone={handleAddFormMilestone}
        onCompressAndSetImage={compressAndSetImage}
        accounts={accounts}
        trips={trips}
        wishlist={wishlist}
        colorOptions={colorOptions}
      />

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
                    goals.find((g) => g.id === showProgressModal)?.category === "FINANCE"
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
      <GoalAIPanel
        goal={showAIModal}
        onClose={() => setShowAIModal(null)}
        onSave={handleSaveAIRoadmap}
        aiMilestone1={aiMilestone1}
        aiMilestone2={aiMilestone2}
        aiMilestone3={aiMilestone3}
        setAiMilestone1={setAiMilestone1}
        setAiMilestone2={setAiMilestone2}
        setAiMilestone3={setAiMilestone3}
        aiRevisionReason={aiRevisionReason}
        setAiRevisionReason={setAiRevisionReason}
      />

      {/* CELEBRATION MODAL */}
      <GoalCelebration
        goal={celebratedGoal}
        onClose={() => setCelebratedGoal(null)}
        onShare={(g) => {
          setCelebratedGoal(null)
          handleShareGoal(g)
        }}
      />

      {/* SHARING MODAL */}
      {shareModalGoal && (
        <GoalShareDialog
          goal={shareModalGoal}
          onClose={() => {
            setShareModalGoal(null)
            setCopiedShareLink(false)
          }}
          shareFormat={shareFormat}
          setShareFormat={setShareFormat}
          isDownloading={isDownloading}
          copiedShareLink={copiedShareLink}
          onCopyLink={() => {
            if (navigator.clipboard?.writeText) {
              navigator.clipboard.writeText(getShareLink(shareModalGoal))
              setCopiedShareLink(true)
              setTimeout(() => setCopiedShareLink(false), 2000)
            }
          }}
          onDownloadStory={handleDownloadStory}
          onDownloadFeed={handleDownloadFeed}
          onUpdateGoal={updateGoal}
          onCompressAndSetImage={compressAndSetImage}
          onUpdateShareModalGoal={(g) => setShareModalGoal(g)}
          progress={getProgressDetails(shareModalGoal).progress}
          currentUser={currentUser}
        />
      )}

      {/* Off-screen Export Containers */}
      {shareModalGoal && (
        <div className="fixed top-[-9999px] left-[-9999px] overflow-hidden" style={{ width: "1080px", height: "1920px" }}>
          <div id={`export-story-${shareModalGoal.id}`} style={{ width: "1080px", height: "1920px" }}>
            <GoalShareCard
              goalName={shareModalGoal.title}
              category={shareModalGoal.category || "FINANCE"}
              targetAmount={shareModalGoal.targetValue}
              currentAmount={shareModalGoal.currentValue}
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
              goalName={shareModalGoal.title}
              category={shareModalGoal.category || "FINANCE"}
              targetAmount={shareModalGoal.targetValue}
              currentAmount={shareModalGoal.currentValue}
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
    </motion.div>
  )
}
