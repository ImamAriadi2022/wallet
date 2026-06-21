/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Suspense, useState, useEffect } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { 
  ArrowLeft, Info, Sparkles, Copy, CheckCircle2
} from "lucide-react"
import GoalShareCard from "@/components/GoalShareCard"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
}

function ShareGoalContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const id = params.id as string
  const byParam = searchParams.get("by")
  const dataParam = searchParams.get("data")

  const [goalData, setGoalData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  useEffect(() => {
    let parsed: any = null

    // 1. Try to load from localStorage using id parameter (same browser local preview)
    if (id && typeof window !== "undefined") {
      const stored = localStorage.getItem(`shared_goal_${id}`)
      if (stored) {
        try {
          parsed = JSON.parse(stored)
        } catch (e) {
          console.error("Failed to parse stored goal data", e)
        }
      }
    }

    // 2. Fallback to data parameter if parsed is still null (external sharing)
    if (!parsed && dataParam) {
      try {
        const decodedJson = decodeURIComponent(escape(atob(dataParam)))
        parsed = JSON.parse(decodedJson)
      } catch (e) {
        console.error("Failed to decode data parameter", e)
      }
    }

    if (parsed) {
      setGoalData(parsed)
    } else {
      setError("Data target pencapaian tidak ditemukan. Tautan mungkin rusak, kedaluwarsa, atau tidak disimpan di browser Anda.")
    }
  }, [id, dataParam])

  const creatorUsername = byParam || goalData?.username || "user_nexai"

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-4">
          <Info className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-black">Tautan Tidak Valid</h2>
        <p className="text-xs text-zinc-455 mt-2 max-w-sm font-semibold leading-relaxed">
          {error}
        </p>
        <button
          onClick={() => router.push("/goals")}
          className="mt-6 px-4 py-2.5 rounded-xl bg-violet-650 hover:bg-violet-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Dashboard
        </button>
      </div>
    )
  }

  if (!goalData) {
    return (
      <div className="min-h-screen bg-zinc-955 flex items-center justify-center p-6 text-white">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Memuat Target Pencapaian...</p>
        </div>
      </div>
    )
  }

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const percentage = goalData.percentage !== undefined ? goalData.percentage : (goalData.targetAmount > 0 ? (goalData.currentAmount / goalData.targetAmount) * 100 : 0)

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="min-h-screen bg-zinc-950 text-zinc-200 py-10 px-4 flex flex-col items-center justify-center relative overflow-hidden"
    >
      {/* Glow Backdrop */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-10 pointer-events-none blur-[120px]"
        style={{
          background: `radial-gradient(circle, ${goalData.color || "#8b5cf6"} 0%, transparent 70%)`
        }}
      />

      <div className="w-full max-w-md space-y-6 relative z-10 flex flex-col items-center">
        {/* Navigation Header */}
        <motion.div variants={itemVariants} className="w-full flex items-center justify-between">
          <button
            onClick={() => router.push("/goals")}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-450 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dashboard
          </button>
          <span className="text-[10px] font-black uppercase bg-violet-500/10 text-violet-400 border border-violet-500/20 px-3 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            NEXAI Share Target
          </span>
        </motion.div>

        {/* Visual Share Card Box */}
        <motion.div variants={itemVariants} className="w-full shadow-2xl border border-zinc-900 rounded-3xl overflow-hidden aspect-[9/16]">
          <GoalShareCard
            goalName={goalData.name}
            category={goalData.category || "FINANCIAL"}
            targetAmount={goalData.targetAmount}
            currentAmount={goalData.currentAmount}
            percentage={percentage}
            color={goalData.color}
            quote={goalData.quote}
            imageUrl={goalData.imageUrl}
            daysSaving={goalData.daysSaving}
            averageSaving={goalData.averageSaving}
            mode="story"
          />
        </motion.div>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="w-full flex flex-col gap-3">
          <button
            onClick={handleCopyLink}
            className="w-full py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? "Link Disalin!" : "Salin Link Target"}</span>
          </button>
        </motion.div>

        {/* CTA Marketing Box */}
        <motion.div
          variants={itemVariants}
          className="w-full bg-gradient-to-r from-violet-900 to-indigo-900 border border-violet-850 rounded-2xl p-4 text-center space-y-2 shadow-lg"
        >
          <span className="text-[8px] font-black uppercase text-violet-300 tracking-widest flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-violet-400 animate-pulse" />
            Buat & Bagikan Targetmu dengan NEXAI OS
          </span>
          <p className="text-[10px] text-violet-100 font-semibold max-w-sm mx-auto leading-relaxed">
            Ingin membuat visualisasi pencapaian Spotify-Wrapped untuk liburan, tabungan mobil, atau kariermu sendiri seperti @{creatorUsername}?
          </p>
          <button
            onClick={() => router.push("/register")}
            className="px-4 py-2 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 text-[10px] font-black transition-all shadow-md mt-1 cursor-pointer"
          >
            Mulai Sekarang - Gratis
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default function ShareGoalPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 text-white">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-450 font-bold uppercase tracking-wider">Memuat Rencana...</p>
        </div>
      </div>
    }>
      <ShareGoalContent />
    </Suspense>
  )
}
