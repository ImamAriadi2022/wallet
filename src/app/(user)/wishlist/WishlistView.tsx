"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"

import { Target, Plus } from "lucide-react"
import { Goal, GoalCategory } from "@/types"
import { toPng } from "html-to-image"

import GoalCard from "./components/GoalCard"
import GoalForm from "./components/GoalForm"
import GoalFilters from "./components/GoalFilters"
import GoalStats from "./components/GoalStats"
import GoalEmptyState from "./components/GoalEmptyState"
import GoalAIPanel from "./components/GoalAIPanel"
import GoalCelebration from "./components/GoalCelebration"
import GoalShareDialog from "./components/GoalShareDialog"
import GoalShareCard from "@/components/GoalShareCard"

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

export default function WishlistView() {
  const { 
    goals, addGoal, addGoalProgress, addGoalMilestone, toggleGoalMilestone,
    deleteGoalMilestone, updateGoal, tasks, projects, addActivityLog, 
    currentUser, verifyAIQuota, incrementAIUsage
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
  const [newDeadline, setNewDeadline] = useState("")
  const [newColor, setNewColor] = useState("#8b5cf6")
  const [newCategory, setNewCategory] = useState<GoalCategory>("CAREER")
  const [progressAmount, setProgressAmount] = useState("")

  // Milestones State
  const [newMilestones, setNewMilestones] = useState<string[]>([])
  const [newFormMilestone, setNewFormMilestone] = useState("")
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("")

  // Celebration & Sharing States
  const [celebratedGoal, setCelebratedGoal] = useState<Goal | null>(null)
  const [shareModalGoal, setShareModalGoal] = useState<Goal | null>(null)
  const [copiedShareLink, setCopiedShareLink] = useState(false)
  const [shareFormat, setShareFormat] = useState<"story" | "feed">("story")
  const [isDownloading, setIsDownloading] = useState(false)
  const [newImageUrl, setNewImageUrl] = useState("")
  const [newQuote, setNewQuote] = useState("")

  // 1. Filter out FINANCE and TRAVEL goals. Focus strictly on education, career, personal/other.
  const resolvedWishlist = (goals || [])
    .filter((g): g is NonNullable<typeof g> => g != null)
    .filter((g) => g.category !== "FINANCE" && g.category !== "TRAVEL")
    .map((goal) => {
      // For wishlist, targetValue is always 100 representing 100% completion of milestones
      return {
        ...goal,
        currentValue: goal.currentValue || 0,
        targetValue: 100
      }
    })

  // Filter based on selected category tab
  const filteredWishlist = resolvedWishlist.filter((g) => {
    if (activeTab === "ALL") return true
    return g.category === activeTab
  })

  // Category counts
  const careerCount = resolvedWishlist.filter(g => g.category === "CAREER").length
  const educationCount = resolvedWishlist.filter(g => g.category === "EDUCATION").length
  const personalCount = resolvedWishlist.filter(g => g.category === "PERSONAL").length
  const otherCount = resolvedWishlist.filter(g => g.category === "OTHER" || g.category === "PROJECT").length

  // Progress Details
  const getProgressDetails = (goal: Goal) => {
    let progress = 0
    if (goal.milestones && goal.milestones.length > 0) {
      const completed = goal.milestones.filter(m => m.isCompleted).length
      progress = (completed / goal.milestones.length) * 100
    } else {
      progress = goal.currentValue || 0
    }

    const remaining = Math.max(100 - progress, 0)
    return { isFinancial: false, progress, remaining }
  }

  const completedCount = resolvedWishlist.filter((g) => {
    const { progress } = getProgressDetails(g)
    return progress >= 100
  }).length

  const handleGenerateAIMilestones = () => {
    if (!verifyAIQuota("goal_roadmap")) return

    incrementAIUsage("goal_roadmap")

    const name = newName.trim() || "Wishlist Baru"
    let recommended: string[] = []

    if (newCategory === "CAREER") {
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

    const createdGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: newName,
      targetValue: 100,
      currentValue: 0,
      targetDate: newDeadline || undefined,
      icon: selectedCategory === "CAREER" ? "briefcase" : selectedCategory === "EDUCATION" ? "graduation" : "target",
      color: newColor,
      category: selectedCategory,
      milestones: newMilestones.map((title, idx) => ({
        id: `m-${Date.now()}-${idx}`,
        title,
        isCompleted: false,
        order: idx
      })),
      relatedTasks: [],
      relatedProjects: [],
      imageUrl: newImageUrl || undefined,
      quote: newQuote || undefined
    }

    addGoal(createdGoal)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "Wishlist Baru Ditambahkan",
      description: `Membuat wishlist baru '${newName}' di kategori ${selectedCategory}.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setNewName("")
    setNewDeadline("")
    setNewColor("#8b5cf6")
    setNewCategory("CAREER")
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
      if (oldProgress < 100 && newCurrent >= 100) {
        setCelebratedGoal(targetGoal)
      }

      addActivityLog({
        id: `act-${Date.now()}`,
        type: "TASK",
        title: "Progress Wishlist Diperbarui",
        description: `Menambahkan progress sebesar ${progressAmount}% pada wishlist '${targetGoal.title}'.`,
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

  const handleDeleteMilestone = (goalId: string, milestoneId: string) => {
    deleteGoalMilestone(goalId, milestoneId)
  }

  const handleCompleteGoal = async (goalId: string) => {
    const targetGoal = goals.find((g) => g.id === goalId)
    if (!targetGoal) return

    if (targetGoal.milestones && targetGoal.milestones.length > 0) {
      const uncompleted = targetGoal.milestones.filter((m) => !m.isCompleted)
      for (const m of uncompleted) {
        await toggleGoalMilestone(goalId, m.id)
      }
    }

    await updateGoal(goalId, {
      currentValue: 100,
      targetValue: 100,
      status: "COMPLETED"
    })

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "Wishlist Diselesaikan",
      description: `Menyelesaikan target impian '${targetGoal.title}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setCelebratedGoal({
      ...targetGoal,
      currentValue: 100,
      targetValue: 100,
      status: "COMPLETED"
    })
  }

  const handleAddMilestone = (goalId: string) => {
    if (!newMilestoneTitle.trim()) return
    addGoalMilestone(goalId, newMilestoneTitle.trim())
    setNewMilestoneTitle("")
  }

  const handleTriggerAIRoadmap = (goalId: string) => {
    const targetGoal = goals.find((g) => g.id === goalId)
    if (!targetGoal) return

    if (!verifyAIQuota("goal_roadmap")) return
    incrementAIUsage("goal_roadmap")

    const items = [
      `Membuat rancangan aksi nyata pertama untuk "${targetGoal.title}"`,
      `Menjadwalkan review progres mingguan & bulanan secara disiplin`,
      `Mencapai kesuksesan penuh dari target yang telah ditentukan`
    ]

    setAiOriginalMilestones(items)
    setAiMilestone1(items[0])
    setAiMilestone2(items[1])
    setAiMilestone3(items[2])
    setAiRevisionReason("")
    setShowAIModal(targetGoal)
  }

  const handleSaveAIRoadmap = async () => {
    if (!showAIModal) return

    const selectedList = [aiMilestone1.trim(), aiMilestone2.trim(), aiMilestone3.trim()].filter(Boolean)
    
    // Save AI roadmap milestones
    for (const title of selectedList) {
      await addGoalMilestone(showAIModal.id, title)
    }

    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "AI Roadmap Diaplikasikan",
      description: `Menambahkan rekomendasi milestone AI untuk '${showAIModal.title}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    setShowAIModal(null)
  }

  const handleShareGoal = (goal: Goal) => {
    const compressed = {
      i: goal.id,
      n: goal.title,
      t: 100,
      c: goal.currentValue,
      g: goal.category || "PERSONAL",
      o: goal.color,
      d: goal.targetDate,
      u: currentUser?.username || "user_nexai",
      s: goal.createdAt,
      q: goal.quote || "",
      p: goal.imageUrl || "",
      m: (goal.milestones || []).map((m) => ({
        t: m.title,
        c: m.isCompleted ? 1 : 0
      }))
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(`shared_goal_${goal.id}`, JSON.stringify(compressed))
    }
    void apiClient.post("/api/public-shares", {
      resourceType: "GOAL",
      resourceId: goal.id,
      title: goal.title,
      owner: currentUser?.username || "user_nexai",
      shareUrl: getShareLink(goal),
      payload: compressed,
    })
    setShareModalGoal(goal)
  }

  const getShareLink = (goal: Goal) => {
    if (typeof window === "undefined") return ""
    const origin = window.location.origin
    const compressed = {
      i: goal.id,
      n: goal.title,
      t: 100,
      c: goal.currentValue,
      g: goal.category || "PERSONAL",
      o: goal.color,
      d: goal.targetDate,
      u: currentUser?.username || "user_nexai",
      s: goal.createdAt,
      q: goal.quote || "",
      p: goal.imageUrl || "",
      m: (goal.milestones || []).map((m) => ({
        t: m.title,
        c: m.isCompleted ? 1 : 0
      }))
    }
    const base64Data = btoa(unescape(encodeURIComponent(JSON.stringify(compressed))))
    return `${origin}/wishlist/share?id=${goal.id}&by=${currentUser?.username || "user"}&data=${base64Data}`
  }

  const handleDownloadStory = async (goal: Goal) => {
    const element = document.getElementById(`export-story-${goal.id}`)
    if (!element) return

    setIsDownloading(true)
    try {
      const dataUrl = await toPng(element, { width: 1080, height: 1920, pixelRatio: 1 })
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
      const dataUrl = await toPng(element, { width: 1080, height: 1350, pixelRatio: 1 })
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

  const handleCopyLink = () => {
    if (!shareModalGoal) return
    const link = getShareLink(shareModalGoal)
    void navigator.clipboard.writeText(link)
    setCopiedShareLink(true)
    setTimeout(() => setCopiedShareLink(false), 2000)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 p-6 max-w-5xl mx-auto"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Target className="w-8 h-8 text-violet-500 animate-pulse" />
            Wishlist
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Rencanakan dan pantau impian non-keuangan Anda (Karier, Pendidikan, Pribadi).
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 nx-btn-primary-solid text-white text-xs font-bold px-5 py-3 rounded-xl shadow-md transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Wishlist</span>
        </button>
      </motion.div>

      {/* STATS */}
      <GoalStats
        completedGoalsCount={completedCount}
        totalGoalsCount={resolvedWishlist.length}
        itemVariants={itemVariants}
      />

      {/* FILTERS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <GoalFilters
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          totalGoalsCount={resolvedWishlist.length}
          careerGoalsCount={careerCount}
          educationGoalsCount={educationCount}
          personalGoalsCount={personalCount}
          otherGoalsCount={otherCount}
          itemVariants={itemVariants}
        />
      </div>

      {/* LIST OF CARDS */}
      {filteredWishlist.length === 0 ? (
        <GoalEmptyState />
      ) : (
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filteredWishlist.map((goal) => {
            const { progress, remaining } = getProgressDetails(goal)
            const isDone = progress >= 100
            
            return (
              <GoalCard
                key={goal.id}
                goal={goal}
                isExpanded={expandedGoalId === goal.id}
                progress={progress}
                remaining={remaining}
                isDone={isDone}
                onToggleExpand={() => setExpandedGoalId(expandedGoalId === goal.id ? null : goal.id)}
                onToggleMilestone={handleToggleMilestone}
                onAddMilestone={handleAddMilestone}
                onDeleteMilestone={handleDeleteMilestone}
                onShareGoal={handleShareGoal}
                onCompressAndSetImage={compressAndSetImage}
                newMilestoneTitle={newMilestoneTitle}
                setNewMilestoneTitle={setNewMilestoneTitle}
                showProgressModal={showProgressModal}
                setShowProgressModal={setShowProgressModal}
                progressAmount={progressAmount}
                setProgressAmount={setProgressAmount}
                onComplete={() => handleCompleteGoal(goal.id)}
              />
            )
          })}
        </motion.div>
      )}

      {/* ADD MODAL */}
      <GoalForm
        showAddModal={showAddModal}
        setShowAddModal={setShowAddModal}
        newName={newName}
        setNewName={setNewName}
        newDeadline={newDeadline}
        setNewDeadline={setNewDeadline}
        newColor={newColor}
        setNewColor={setNewColor}
        newCategory={newCategory}
        setNewCategory={setNewCategory}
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
        colorOptions={colorOptions}
      />

      {/* PROGRESS MODAL */}
      <AnimatePresence>
        {showProgressModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Tambah Progress (%)</h3>
              <input
                type="number"
                placeholder="Contoh: 10"
                value={progressAmount}
                onChange={(e) => setProgressAmount(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-855 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-semibold"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowProgressModal(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-white rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddProgress(showProgressModal)}
                  className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-755 text-white rounded-xl text-xs font-bold"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* AI ROADMAP MODAL */}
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

      {/* CELEBRATION */}
      <GoalCelebration
        goal={celebratedGoal}
        onClose={() => setCelebratedGoal(null)}
        onShare={handleShareGoal}
      />

      {/* SHARE DIALOG */}
      {shareModalGoal && (
        <GoalShareDialog
          goal={shareModalGoal}
          onClose={() => setShareModalGoal(null)}
          shareFormat={shareFormat}
          setShareFormat={setShareFormat}
          isDownloading={isDownloading}
          copiedShareLink={copiedShareLink}
          onCopyLink={handleCopyLink}
          onDownloadStory={() => handleDownloadStory(shareModalGoal)}
          onDownloadFeed={() => handleDownloadFeed(shareModalGoal)}
          onUpdateGoal={updateGoal}
          onCompressAndSetImage={compressAndSetImage}
          onUpdateShareModalGoal={setShareModalGoal}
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
              category={shareModalGoal.category || "PERSONAL"}
              targetAmount={100}
              currentAmount={shareModalGoal.currentValue}
              percentage={getProgressDetails(shareModalGoal).progress}
              color={shareModalGoal.color}
              mode="story"
              imageUrl={shareModalGoal.imageUrl}
              quote={shareModalGoal.quote}
              startDate={shareModalGoal.createdAt}
              targetDate={shareModalGoal.targetDate}
              isExport
            />
          </div>
          <div id={`export-feed-${shareModalGoal.id}`} style={{ width: "1080px", height: "1350px" }}>
            <GoalShareCard
              goalName={shareModalGoal.title}
              category={shareModalGoal.category || "PERSONAL"}
              targetAmount={100}
              currentAmount={shareModalGoal.currentValue}
              percentage={getProgressDetails(shareModalGoal).progress}
              color={shareModalGoal.color}
              mode="feed"
              imageUrl={shareModalGoal.imageUrl}
              quote={shareModalGoal.quote}
              startDate={shareModalGoal.createdAt}
              targetDate={shareModalGoal.targetDate}
              isExport
            />
          </div>
        </div>
      )}
    </motion.div>
  )
}
