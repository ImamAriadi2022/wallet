"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { apiClient } from "@/lib/api-client"
import { 
  Plane, MapPin, Calendar, Wallet, CheckSquare, 
  Clock, ArrowLeft, Info, CalendarRange, Sparkles
} from "lucide-react"
import { formatCurrency, formatShortDate } from "@/lib/formatter"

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

function SharePageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const dataParam = searchParams.get("data")
  const idParam = searchParams.get("id")
  const byParam = searchParams.get("by")
  
  const [tripData, setTripData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Local state for checking items (interactive but not persisted to context)
  const [localChecklist, setLocalChecklist] = useState<any[]>([])

  useEffect(() => {
    let parsed: any = null

    // 1. Try to load from localStorage using id parameter
    if (idParam && typeof window !== 'undefined') {
      const stored = localStorage.getItem(`shared_trip_${idParam}`)
      if (stored) {
        try {
          parsed = JSON.parse(stored)
        } catch (e) {
          console.error("[JSON_PARSE] Failed to parse stored trip data", { error: e, key: `shared_trip_${idParam}`, rawPreview: stored?.substring(0, 200) })
        }
      }
    }

    // 2. Fallback to data parameter if parsed is still null
    if (!parsed && dataParam) {
      try {
        const decodedJson = decodeURIComponent(escape(atob(dataParam)))
        parsed = JSON.parse(decodedJson)
      } catch (e) {
        console.error("[JSON_PARSE] Failed to decode trip data parameter", { error: e, dataPreview: dataParam?.substring(0, 100) })
      }
    }

    if (parsed) {
      setTripData(parsed)
      if (parsed.checklist) {
        setLocalChecklist(parsed.checklist)
      }
      if (idParam) {
        void apiClient.post("/api/public-shares/view", {
          resourceType: "TRIP",
          resourceId: idParam,
        })
      }
    } else {
      setError("Data rencana perjalanan tidak ditemukan. Tautan mungkin rusak, sudah kedaluwarsa, atau tidak disimpan di local storage peramban Anda.")
    }
  }, [idParam, dataParam])

  const creatorUsername = byParam || tripData?.username

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-4">
          <Info className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-black text-zinc-900 dark:text-white">Tautan Tidak Valid</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm font-semibold leading-relaxed">
          {error}
        </p>
        <button
          onClick={() => router.push("/travel")}
          className="mt-6 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Dashboard Travel
        </button>
      </div>
    )
  }

  if (!tripData) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-450 dark:text-zinc-550 font-bold uppercase tracking-wider">Memuat Rencana Perjalanan...</p>
        </div>
      </div>
    )
  }

  const toggleLocalChecklist = (index: number) => {
    setLocalChecklist(prev => prev.map((item, idx) => 
      idx === index ? { ...item, isCompleted: !item.isCompleted } : item
    ))
  }

  const budgetBreakdown = tripData.budgetBreakdown || {
    transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 py-10 px-4 sm:px-6"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* HEADER BAR */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <button
            onClick={() => router.push("/travel")}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dashboard
          </button>
          <span className="text-[10px] font-black uppercase bg-violet-500/10 text-violet-500 border border-violet-500/20 px-3 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            NEXAI Share Link
          </span>
        </motion.div>

        {/* TRIP PROFILE CARD */}
        <motion.div 
          variants={itemVariants} 
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-violet-500/5 to-transparent pointer-events-none" />
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shrink-0">
              <Plane className="w-7 h-7" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black text-zinc-900 dark:text-white">{tripData.title}</h1>
                {creatorUsername && (
                  <span className="text-[9px] font-black uppercase tracking-wider bg-violet-500/10 text-violet-500 border border-violet-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    by @{creatorUsername}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-bold flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-4 h-4 text-rose-500" />
                {tripData.destination}
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <Calendar className="w-4 h-4" />
                {formatShortDate(tripData.startDate)} - {formatShortDate(tripData.endDate)}
              </p>
            </div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">Total Estimasi Budget</span>
            <span className="text-2xl font-black text-violet-650 dark:text-violet-405">{formatCurrency(tripData.budget)}</span>
          </div>
        </motion.div>

        {/* PROMOTION BANNER */}
        <motion.div 
          variants={itemVariants}
          className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20" />
          <div className="space-y-1 z-10 text-center md:text-left">
            <h3 className="text-sm font-black uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-300 animate-pulse" />
              Kelola Perjalanan & Keuangan Anda dengan NEXAI OS
            </h3>
            <p className="text-xs text-violet-100 font-semibold max-w-xl leading-relaxed">
              Ingin membuat rencana liburan pintar seperti ini? Gabung NEXAI OS sekarang untuk mengotomasi checklist barang bawaan berbasis AI, melacak budget tabungan, dan berkolaborasi secara real-time!
            </p>
          </div>
          <button
            onClick={() => router.push("/register")}
            className="px-5 py-3 rounded-2xl bg-white text-zinc-950 hover:bg-zinc-100 text-xs font-black transition-all shadow-md shrink-0 z-10 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            Coba NEXAI OS Gratis
          </button>
        </motion.div>

        {/* CONTENT LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* LEFT COLUMN: BUDGET BREAKDOWN & CHECKLIST (3 COLS) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* BUDGET BREAKDOWN CARD */}
            <motion.div 
              variants={itemVariants} 
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4"
            >
              <h2 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-violet-500" />
                Rencana Anggaran Biaya
              </h2>
              <div className="space-y-3">
                {[
                  { key: "transport", label: "Transportasi", color: "bg-blue-500" },
                  { key: "accommodation", label: "Akomodasi (Penginapan)", color: "bg-indigo-500" },
                  { key: "food", label: "Konsumsi (Makanan)", color: "bg-amber-500" },
                  { key: "tourism", label: "Wisata (Tiket Masuk)", color: "bg-emerald-500" },
                  { key: "shopping", label: "Belanja & Souvenir", color: "bg-pink-500" },
                  { key: "emergencyFund", label: "Dana Darurat", color: "bg-red-500" },
                  { key: "other", label: "Lain-lain", color: "bg-zinc-500" }
                ].map(cat => {
                  const val = budgetBreakdown[cat.key] || 0
                  if (val === 0) return null
                  const percent = tripData.budget > 0 ? (val / tripData.budget) * 100 : 0
                  return (
                    <div key={cat.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-355">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                          {cat.label}
                        </span>
                        <span>{formatCurrency(val)} ({percent.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
                        <div className={`h-full rounded-full ${cat.color}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>

            {/* CHECKLIST ITEMS CARD */}
            <motion.div 
              variants={itemVariants} 
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4"
            >
              <h2 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-violet-500" />
                Checklist Barang Bawaan
              </h2>
              <div className="space-y-3">
                {localChecklist.length > 0 ? (
                  localChecklist.map((item, idx) => (
                    <div 
                      key={idx}
                      onClick={() => toggleLocalChecklist(idx)}
                      className="flex items-start gap-3 p-3 bg-zinc-50 dark:bg-zinc-955 hover:bg-zinc-100/50 dark:hover:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-850 cursor-pointer transition-colors"
                    >
                      <div                       className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 mt-0.5 ${
                        item.isCompleted
                          ? "bg-violet-650 border-violet-650 text-white"
                          : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-transparent"
                      }`}>
                        <span className="text-[10px] font-bold">✓</span>
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs font-bold ${item.isCompleted ? "line-through text-zinc-400" : "text-zinc-900 dark:text-white"}`}>
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[8px] font-black uppercase tracking-wider bg-zinc-200 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-750">
                            {item.category}
                          </span>
                          {item.notes && (
                            <span className="text-[9.5px] font-medium text-zinc-400 dark:text-zinc-500 italic">
                              - {item.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-zinc-450 dark:text-zinc-550 font-bold text-xs">
                    Tidak ada item checklist bawaan.
                  </div>
                )}
              </div>
            </motion.div>

          </div>

          {/* RIGHT COLUMN: DAILY HOURLY AGENDA (2 COLS) */}
          <div className="lg:col-span-2">
            <motion.div 
              variants={itemVariants} 
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4 min-h-[400px]"
            >
              <h2 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-1.5">
                <CalendarRange className="w-4.5 h-4.5 text-violet-500" />
                Agenda Kegiatan Harian
              </h2>

              <div className="space-y-6">
                {tripData.agenda && tripData.agenda.length > 0 ? (
                  Array.from(new Set(tripData.agenda.map((a: any) => a.day)))
                    .sort((a: any, b: any) => a - b)
                    .map((dayNum: any) => {
                      const dayItems = tripData.agenda.filter((a: any) => a.day === dayNum)
                      return (
                        <div key={dayNum} className="space-y-3">
                          <span className="text-[9px] font-black uppercase tracking-wider bg-violet-500/10 text-violet-505 px-2.5 py-0.5 rounded-full border border-violet-500/20 inline-block">
                            Hari Ke-{dayNum}
                          </span>
                          <div className="border-l border-zinc-200 dark:border-zinc-800 pl-3 ml-3.5 space-y-3.5">
                            {dayItems.map((item: any, idx: number) => (
                              <div key={idx} className="relative bg-zinc-50 dark:bg-zinc-955 p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
                                <div className="absolute -left-[18px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-violet-500" />
                                <div className="flex items-center gap-2 text-[10px] font-black text-violet-600 dark:text-violet-405 mb-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{item.startTime} - {item.endTime}</span>
                                  {item.location && (
                                    <>
                                      <span className="text-zinc-300 dark:text-zinc-700">•</span>
                                      <span className="text-zinc-400 dark:text-zinc-500 font-extrabold flex items-center gap-0.5">
                                        <MapPin className="w-3 h-3 text-rose-500" />
                                        {item.location}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug">{item.activity}</h4>
                                {item.notes && (
                                  <p className="text-[9.5px] font-medium text-zinc-500 dark:text-zinc-450 mt-1 leading-relaxed leading-relaxed bg-white dark:bg-zinc-900/60 p-2 rounded border border-zinc-200/20">
                                    {item.notes}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })
                ) : (
                  <div className="text-center py-10 text-zinc-450 dark:text-zinc-550 font-bold text-xs flex flex-col items-center justify-center">
                    <CalendarRange className="w-8 h-8 text-zinc-400 mb-2" />
                    Belum ada agenda kegiatan yang dicatat.
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function SharePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-955 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Memuat Halaman Share...</p>
        </div>
      </div>
    }>
      <SharePageContent />
    </Suspense>
  )
}
