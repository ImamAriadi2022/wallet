"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { apiClient } from "@/lib/api-client"
import { 
  Trophy, ArrowLeft, Info, Sparkles, CheckSquare, 
  Copy, CheckCircle2, ShieldCheck, Target
} from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/formatter"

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

const decompressPayload = (compressed: any) => {
  if (!compressed) return null
  return {
    id: compressed.i,
    name: compressed.n,
    targetAmount: compressed.t,
    currentAmount: compressed.c,
    category: compressed.g,
    color: compressed.o,
    deadline: compressed.d,
    username: compressed.u,
    startDate: compressed.s,
    quote: compressed.q,
    imageUrl: compressed.p,
    milestones: (compressed.m || []).map((m: any) => ({
      title: m.t,
      completed: m.c === 1
    })),
    completedAt: compressed.s ? new Date(compressed.s).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' }) : ""
  }
}

function GoalShareContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const idParam = searchParams.get("id")
  const byParam = searchParams.get("by")
  const dataParam = searchParams.get("data")

  const [goalData, setGoalData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  useEffect(() => {
    let parsed: any = null

    // 1. Try to load from localStorage if the user is previewing on the same browser
    if (idParam && typeof window !== "undefined") {
      const stored = localStorage.getItem(`shared_goal_${idParam}`)
      if (stored) {
        try {
          let rawParsed = JSON.parse(stored)
          if (rawParsed && (rawParsed.n !== undefined || rawParsed.i !== undefined)) {
            rawParsed = decompressPayload(rawParsed)
          }
          parsed = rawParsed
        } catch (e) {
          console.error("[JSON_PARSE] Failed to parse stored goal data", { error: e, key: `shared_goal_${idParam}`, rawPreview: stored?.substring(0, 200) })
        }
      }
    }

    // 2. Fallback to data parameter (Base64 payload) for sharing across devices/browsers
    if (!parsed && dataParam) {
      try {
        const decodedJson = decodeURIComponent(escape(atob(dataParam)))
        let rawParsed = JSON.parse(decodedJson)
        if (rawParsed && (rawParsed.n !== undefined || rawParsed.i !== undefined)) {
          rawParsed = decompressPayload(rawParsed)
        }
        parsed = rawParsed
      } catch (e) {
        console.error("[JSON_PARSE] Failed to decode goal data parameter", { error: e, dataPreview: dataParam?.substring(0, 100) })
      }
    }

    if (parsed) {
      setGoalData(parsed)
      if (idParam) {
        void apiClient.post("/api/public-shares/view", {
          resourceType: "GOAL",
          resourceId: idParam,
        })
      }
    } else {
      setError("Data target pencapaian tidak ditemukan. Tautan mungkin salah, kedaluwarsa, atau tidak tersimpan di browser Anda.")
    }
  }, [idParam, dataParam])

  const creatorUsername = byParam || goalData?.username || "user_nexai"

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-4 animate-pulse">
          <Info className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-black text-zinc-900 dark:text-white">Tautan Tidak Valid</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm font-semibold leading-relaxed">
          {error}
        </p>
        <button
          onClick={() => router.push("/wishlist")}
          className="mt-6 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Dashboard Target
        </button>
      </div>
    )
  }

  if (!goalData) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-955 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-455 dark:text-zinc-555 font-bold uppercase tracking-wider">Memuat Target Pencapaian...</p>
        </div>
      </div>
    )
  }

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const totalMilestonesCount = (goalData.milestones || []).length
  const percentage = goalData.percentage !== undefined ? goalData.percentage : (goalData.targetAmount > 0 ? (goalData.currentAmount / goalData.targetAmount) * 100 : 0)
  const isDone = percentage >= 100

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="min-h-screen bg-zinc-950 text-zinc-200 py-10 px-4 flex flex-col items-center justify-center relative overflow-hidden"
    >
      {/* Decorative background glows */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-10 pointer-events-none blur-[120px] transition-all duration-1000"
        style={{
          background: `radial-gradient(circle, ${goalData.color || "#8b5cf6"} 0%, transparent 70%)`
        }}
      />

      <div className="w-full max-w-md space-y-6 relative z-10 flex flex-col items-center">
        {/* Navigation header */}
        <motion.div variants={itemVariants} className="w-full flex items-center justify-between">
          <button
            onClick={() => router.push("/wishlist")}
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

        {/* 9:16 Certificate of Victory Card */}
        <motion.div
          variants={itemVariants}
          className="relative w-full aspect-[9/16] bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
        >
          {/* Card internal glow overlay */}
          <div 
            className="absolute inset-x-0 top-0 h-1/2 opacity-25 blur-3xl pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${goalData.color || "#8b5cf6"} 0%, transparent 80%)`
            }}
          />

          {/* Certificate Header */}
          <div className="relative z-10 flex items-center justify-between border-b border-zinc-800/60 pb-3">
            <div className="flex items-center gap-1.5">
              <div 
                className="w-5 h-5 rounded-md flex items-center justify-center text-xs font-black shadow-inner"
                style={{
                  backgroundColor: `${goalData.color || "#7c3aed"}15`,
                  color: goalData.color || "#7c3aed",
                  borderColor: `${goalData.color || "#7c3aed"}30`,
                }}
              >
                N
              </div>
              <span className="text-[9px] font-black tracking-widest text-white uppercase">NEXAI OS</span>
            </div>
            <span className="text-[7px] text-zinc-500 font-extrabold uppercase tracking-wider flex items-center gap-0.5">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-500" /> Pencapaian Terverifikasi
            </span>
          </div>

          {/* Achievement Trophy Icon & Label */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-3 py-4">
            {goalData.imageUrl ? (
              <div
                className="bg-white text-zinc-900 shadow-xl relative transition-transform hover:scale-[1.02] transform rotate-[-2deg]"
                style={{
                  padding: "8px 8px 20px 8px",
                  borderRadius: "6px",
                  width: "120px",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.4)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <div className="overflow-hidden bg-zinc-100 aspect-square rounded-sm">
                  {/* Image: external URL, keeping img tag */}<img 
                    src={goalData.imageUrl} 
                    alt={goalData.name} 
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-center font-serif italic text-zinc-700 font-bold mt-2 text-[7px]">
                  Dokumentasi Perjuangan
                </div>
              </div>
            ) : (
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-xl"
                style={{
                  backgroundColor: `${goalData.color || "#7c3aed"}15`,
                  color: goalData.color || "#7c3aed",
                  borderColor: `${goalData.color || "#7c3aed"}30`,
                }}
              >
                {isDone ? (
                  <Trophy className="w-8 h-8 animate-bounce" style={{ animationDuration: "3s" }} />
                ) : (
                  <Target className="w-8 h-8 animate-pulse" />
                )}
              </div>
            )}

            <div className="space-y-1">
              <span className={`text-[8px] font-black tracking-widest border px-2.5 py-1 rounded-full uppercase ${
                isDone 
                  ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/20" 
                  : "bg-amber-500/10 text-amber-450 border-amber-500/20"
              }`}>
                {isDone ? "TARGET TERCAPAI 100%" : `PROGRESS TARGET ${percentage.toFixed(0)}%`}
              </span>
              <h1 className="text-lg font-black tracking-tight text-white leading-snug pt-1">
                {goalData.name}
              </h1>
              <span className="text-[8px] font-black uppercase text-zinc-500 tracking-wider">
                Kategori: {goalData.category || "FINANCIAL"}
              </span>
            </div>
          </div>

          {/* Target Value Box */}
          <div className="relative z-10 bg-zinc-950/60 border border-zinc-800 rounded-2xl p-3 text-center space-y-0.5">
            <span className="text-[7px] uppercase tracking-wider text-zinc-500 font-bold block">
              {isDone ? "Nominal Sasaran Berhasil Dicapai" : "Nominal Terkumpul / Sasaran"}
            </span>
            <span className="text-base font-black text-emerald-405">
              {goalData.category === "FINANCIAL" || !goalData.category ? (
                isDone 
                  ? formatCurrency(goalData.targetAmount) 
                  : `${formatCurrency(goalData.currentAmount)} / ${formatCurrency(goalData.targetAmount)}`
              ) : (
                isDone 
                  ? `${goalData.targetAmount}%` 
                  : `${goalData.currentAmount}% / ${goalData.targetAmount}%`
              )}
            </span>
            {goalData.deadline && (
              <span className="text-[7px] text-zinc-650 block font-bold">
                Tenggat: {formatDate(goalData.deadline)}
              </span>
            )}
          </div>

          {/* Custom Quote Box */}
          {goalData.quote && (
            <div className="relative z-10 bg-zinc-950/40 border border-zinc-850 p-2.5 rounded-2xl text-center">
              <span className="text-[8px] font-semibold italic text-zinc-400 block leading-relaxed">
                &ldquo;{goalData.quote}&rdquo;
              </span>
            </div>
          )}

          {/* Milestones Checklist Box */}
          <div className="relative z-10 bg-zinc-950/30 border border-zinc-850 p-3 rounded-2xl space-y-2 flex-1 my-3 overflow-y-auto max-h-[140px] pr-1">
            <span className="text-[7px] font-black uppercase text-zinc-500 tracking-widest block">Milestones & Detail</span>
            {totalMilestonesCount === 0 ? (
              <div className="flex items-center gap-1.5 text-[9px] text-zinc-400 font-semibold italic">
                <CheckSquare className="w-3.5 h-3.5 text-zinc-500" />
                <span>Seluruh target terkumpul & diselesaikan</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {(goalData.milestones || []).map((m: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-1.5 text-[8.5px] font-semibold text-zinc-300">
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${m.completed ? "text-emerald-500" : "text-zinc-650"}`} />
                    <span className={m.completed ? "line-through text-zinc-500" : ""}>{m.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certificate Footer */}
          <div className="relative z-10 border-t border-zinc-800/60 pt-3 flex items-center justify-between">
            <div className="flex flex-col text-left">
              <span className="text-[5.5px] text-zinc-500 font-bold uppercase tracking-wider">Pemilik Target</span>
              <span className="text-[8.5px] font-black text-violet-400">@{creatorUsername}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-[5.5px] text-zinc-500 font-bold uppercase tracking-wider">Tercapai Pada</span>
              <span className="text-[7.5px] font-black text-zinc-400">{goalData.completedAt || new Date().toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        </motion.div>

        {/* Action Controls */}
        <motion.div variants={itemVariants} className="w-full flex flex-col gap-2.5">
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-[10px] leading-relaxed text-zinc-400 font-semibold text-center">
            📸 <span className="text-white font-black">Bagikan ke Sosial Media:</span> Ambil screenshot layar ponsel Anda untuk memposting kartu sertifikat di atas sebagai gambar ke Story WhatsApp / Instagram!
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyLink}
              className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? "Link Disalin!" : "Salin Link Publik"}</span>
            </button>
          </div>
        </motion.div>

        {/* Marketing CTA Banner */}
        <motion.div
          variants={itemVariants}
          className="w-full bg-gradient-to-r from-violet-900 to-indigo-900 border border-violet-850 rounded-2xl p-4 text-center space-y-2 shadow-lg"
        >
          <span className="text-[8px] font-black uppercase text-violet-300 tracking-widest flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-violet-400" />
            Rencanakan & Raih Targetmu Bersama NEXAI
          </span>
          <p className="text-[10px] text-violet-100 font-semibold max-w-sm mx-auto leading-relaxed">
            Ingin melacak dana liburan, tabungan impian, atau jenjang kariermu dengan dashboard finansial cerdas, milestone otomatis, dan sinkronisasi saldo seperti @{creatorUsername}?
          </p>
          <button
            onClick={() => router.push("/register")}
            className="px-4 py-2 rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 text-[10px] font-black transition-all shadow-md mt-1 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            Coba NEXAI OS Sekarang
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default function GoalSharePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-955 flex items-center justify-center p-6 text-white">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-455 font-bold uppercase tracking-wider">Memuat Rencana...</p>
        </div>
      </div>
    }>
      <GoalShareContent />
    </Suspense>
  )
}
