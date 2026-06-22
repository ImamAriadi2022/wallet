"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { Brain, Sparkles, AlertCircle, ArrowRight, ShieldAlert, CheckCircle, Plus, Send, RefreshCw, BarChart2, DollarSign } from "lucide-react"

interface RoadmapPhase {
  title: string
  description: string
  tasks: string[]
}

export default function AICenterPage() {
  const { 
    aiConsents, setAIConsent, addProject, addTask, accounts, transactions, goals,
    verifyAIQuota, incrementAIUsage
  } = useApp()
  
  // AI Planner States
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedProjectName, setGeneratedProjectName] = useState("")
  const [generatedRoadmap, setGeneratedRoadmap] = useState<RoadmapPhase[]>([])
  const [importSuccess, setImportSuccess] = useState(false)

  // Advisor States
  const [selectedAdvisor, setSelectedAdvisor] = useState<"finance" | "goals">("finance")

  // Generate mock roadmap based on user prompt
  const handleGenerateRoadmap = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    if (!verifyAIQuota("project_milestone")) return

    incrementAIUsage("project_milestone")

    setIsGenerating(true)
    setImportSuccess(false)
    setGeneratedRoadmap([])

    // Simulate AI generation time
    setTimeout(() => {
      const projName = prompt.length > 30 ? prompt.slice(0, 30) + "..." : prompt
      setGeneratedProjectName(projName)
      
      const mockPhases: RoadmapPhase[] = [
        {
          title: "Fase 1: Perencanaan & Arsitektur",
          description: "Mendefinisikan spesifikasi kebutuhan teknis dan skema basis data.",
          tasks: [
            `Analisis kompetitor untuk produk: ${projName}`,
            "Perancangan database relasional & skema entitas",
            "Penyusunan API Contract & dokumentasi sistem"
          ]
        },
        {
          title: "Fase 2: Pembuatan Desain UI/UX",
          description: "Mendesain high-fidelity mockup untuk alur kerja pengguna utama.",
          tasks: [
            "Pembuatan User Flow & Wireframe layout utama",
            "Desain UI bertema Glassmorphism di Figma",
            "Pengujian usability prototipe interaktif"
          ]
        },
        {
          title: "Fase 3: Implementasi Inti (Core)",
          description: "Pengembangan front-end dan integrasi logika modular.",
          tasks: [
            "Inisialisasi project & pembuatan design system dasar",
            "Implementasi State Management global",
            "Pembuatan UI Dashboard utama yang responsif"
          ]
        },
        {
          title: "Fase 4: Verifikasi & Rilis",
          description: "Pengujian kualitas produk dan setup rilis.",
          tasks: [
            "Pengujian fungsionalitas & perbaikan bug",
            "Uji coba performa dan kompilasi statis",
            "Deploy aplikasi ke cloud & rilis versi Alpha"
          ]
        }
      ]

      setGeneratedRoadmap(mockPhases)
      setIsGenerating(false)
    }, 2000)
  }

  // Import mock roadmap tasks to AppContext
  const handleImportToWorkspace = () => {
    if (!generatedProjectName || generatedRoadmap.length === 0) return

    // 1. Create a Project
    const newProjectId = `proj-${Date.now()}`
    const mockProject = {
      id: newProjectId,
      title: `AI: ${generatedProjectName}`,
      description: `Rencana kerja yang dibuat secara otomatis oleh NEXAI Planner berdasarkan prompt: "${prompt}"`,
      progress: 0,
      status: "PLANNING" as const,
      color: "#8b5cf6" // Violet
    }
    addProject(mockProject)

    // 2. Create tasks under this project
    generatedRoadmap.forEach((phase, pIdx) => {
      phase.tasks.forEach((taskTitle, tIdx) => {
        addTask({
          id: `tsk-ai-${pIdx}-${tIdx}-${Date.now()}`,
          title: taskTitle,
          description: `${phase.title}: ${phase.description}`,
          priority: pIdx === 0 ? ("HIGH" as const) : ("MEDIUM" as const),
          status: pIdx === 0 ? ("Todo" as const) : ("Backlog" as const),
          dueDate: new Date(Date.now() + (pIdx + 1) * 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          labels: ["AI Generated", generatedProjectName],
          projectId: newProjectId
        })
      })
    })

    setImportSuccess(true)
  }

  // Calculate real metrics for advisor
  const cashAccounts = accounts.filter(a => a.type === "PHYSICAL_CASH" || a.type === "DIGITAL_BALANCE")
  const totalCash = cashAccounts.reduce((sum, a) => sum + a.balance, 0)
  const expenseTransactions = transactions.filter(t => t.type === "EXPENSE")
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)
  
  // Format currency helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num)
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Brain className="w-7 h-7 text-violet-500 animate-pulse" />
            AI Intelligence Center
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Asisten cerdas pendukung produktivitas, pembuatan roadmap otomatis, dan advisor keuangan Anda.
          </p>
        </div>
      </div>

      {/* CONSENT WARNING AREA */}
      {!aiConsents.analyzeData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400">Persetujuan Akses Data AI Belum Aktif</h4>
              <p className="text-[11px] text-zinc-650 dark:text-zinc-400 mt-0.5 leading-relaxed font-semibold">
                AI memerlukan persetujuan privasi untuk mengakses tugas, target tabungan, dan data keuangan Anda agar dapat memberikan analisis yang optimal.
              </p>
            </div>
          </div>
          <button
            onClick={() => setAIConsent("analyzeData", true)}
            className="text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 px-4 py-2 rounded-xl transition-all whitespace-nowrap self-start sm:self-center"
          >
            Aktifkan Persetujuan AI
          </button>
        </motion.div>
      )}

      {/* Grid Layout: Left (AI Planner), Right (Advisors) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: AI Planner (Col span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">AI Planner & Project Generator</h3>
                  <p className="text-[10px] text-zinc-400">Masukkan prompt untuk memecah project menjadi milestone dan tugas terperinci.</p>
                </div>
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleGenerateRoadmap} className="flex gap-2">
              <input
                type="text"
                placeholder='Contoh: "Bangun aplikasi ParkFinder v1.0" atau "Persiapan ujian TOEFL 600"'
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={!aiConsents.analyzeData || isGenerating}
                className={`flex-1 bg-zinc-50 dark:bg-zinc-950 border text-xs font-medium px-4 py-3 rounded-xl outline-none transition-colors ${
                  !aiConsents.analyzeData
                    ? "border-zinc-200 dark:border-zinc-800 cursor-not-allowed opacity-50"
                    : "border-zinc-200 dark:border-zinc-800 focus:border-violet-500 dark:text-white"
                }`}
              />
              <button
                type="submit"
                disabled={!aiConsents.analyzeData || isGenerating || !prompt.trim()}
                className="bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white rounded-xl px-4 flex items-center justify-center transition-colors disabled:text-zinc-500 font-bold text-xs"
              >
                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>

            {/* AI Generator Output */}
            <AnimatePresence mode="wait">
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center justify-center py-12 space-y-3"
                >
                  <Brain className="w-10 h-10 text-violet-500 animate-bounce" />
                  <p className="text-xs font-bold text-zinc-650 dark:text-zinc-350">Kecerdasan NEXAI sedang menganalisis prompt...</p>
                  <p className="text-[10px] text-zinc-400">Memetakan milestone proyek dan menyusun daftar checklist tugas.</p>
                </motion.div>
              )}

              {generatedRoadmap.length > 0 && !isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 border-t border-zinc-100 dark:border-zinc-850 pt-5 space-y-5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-black text-violet-500 tracking-wider">Hasil Analisis AI</span>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
                        Roadmap untuk: <span className="text-violet-500">&quot;{generatedProjectName}&quot;</span>
                      </h4>
                    </div>
                    
                    {!importSuccess ? (
                      <button
                        onClick={handleImportToWorkspace}
                        className="flex items-center gap-1 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-950/80 px-3.5 py-1.8 rounded-xl text-xs font-bold border border-violet-100 dark:border-violet-900/50 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Impor ke Workspace</span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-3.5 py-1.8 rounded-xl text-xs font-bold">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Berhasil Diimpor!</span>
                      </span>
                    )}
                  </div>

                  {/* Vertical Roadmap Timeline */}
                  <div className="relative pl-6 border-l border-zinc-150 dark:border-zinc-800 space-y-6">
                    {generatedRoadmap.map((phase, pIdx) => (
                      <div key={pIdx} className="relative">
                        {/* Dot indicator */}
                        <div className="absolute left-[-29.5px] top-1 w-4 h-4 rounded-full bg-violet-600 border-4 border-white dark:border-zinc-900 flex items-center justify-center shadow" />
                        
                        <div>
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-white">{phase.title}</h5>
                          <p className="text-[10px] text-zinc-450 mt-0.5">{phase.description}</p>
                          
                          {/* Task checklist within phase */}
                          <div className="mt-2.5 space-y-1.5">
                            {phase.tasks.map((task, tIdx) => (
                              <div
                                key={tIdx}
                                className="flex items-center gap-2 px-3 py-2 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-lg text-[10px] font-semibold text-zinc-700 dark:text-zinc-300"
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                                <span>{task}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: AI Advisors (Col span 1) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col h-full">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Brain className="w-4 h-4 text-violet-500" />
              NEXAI Advisor
            </h3>
            
            {/* Tab selection */}
            <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 p-1 rounded-xl mt-3">
              <button
                onClick={() => setSelectedAdvisor("finance")}
                className={`py-2 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  selectedAdvisor === "finance" ? "bg-violet-600 text-white shadow-sm" : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-900"
                }`}
              >
                <DollarSign className="w-3 h-3" />
                <span>Financial Advisor</span>
              </button>
              <button
                onClick={() => setSelectedAdvisor("goals")}
                className={`py-2 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  selectedAdvisor === "goals" ? "bg-violet-600 text-white shadow-sm" : "text-zinc-550 dark:text-zinc-400 hover:text-zinc-900"
                }`}
              >
                <BarChart2 className="w-3 h-3" />
                <span>Goal Advisor</span>
              </button>
            </div>

            <div className="flex-1 mt-4">
              <AnimatePresence mode="wait">
                {selectedAdvisor === "finance" ? (
                  <motion.div
                    key="finance"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 text-xs"
                  >
                    {!aiConsents.analyzeData ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <AlertCircle className="w-8 h-8 text-zinc-400 mb-2" />
                        <p className="text-[11px] text-zinc-400">Persetujuan AI nonaktif. Aktifkan persetujuan privasi terlebih dahulu.</p>
                      </div>
                    ) : (
                      <>
                        <div className="bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 rounded-2xl p-4">
                          <span className="text-[8px] bg-violet-600/10 text-violet-600 dark:text-violet-400 font-black px-1.5 py-0.5 rounded">Rekomendasi Utama</span>
                          <h4 className="font-bold text-zinc-900 dark:text-white mt-2">Optimalisasi Tabungan & Pengeluaran</h4>
                          <p className="text-[10px] text-zinc-550 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
                            Berdasarkan kas aktif Anda sebesar <span className="text-zinc-900 dark:text-white font-bold">{formatIDR(totalCash)}</span> dan pengeluaran bulan ini senilai <span className="text-red-500 font-bold">{formatIDR(totalExpense)}</span>, sistem mendeteksi rasio tabungan yang sehat.
                          </p>
                          <div className="mt-3 text-[10px] text-zinc-550 dark:text-zinc-450 font-semibold space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-2.5">
                            <p className="flex items-start gap-1">
                              <span className="text-violet-500">1.</span> Pindahkan Rp 1.500.000 dari DANA ke Seabank untuk memperoleh bunga pasif harian.
                            </p>
                            <p className="flex items-start gap-1">
                              <span className="text-violet-500">2.</span> Kurangi pengeluaran kategori makanan ringan (seperti kopi harian) sekitar 15% untuk mempercepat tercapainya target &quot;Dana Laptop&quot;.
                            </p>
                          </div>
                        </div>

                        <div className="border border-zinc-150 dark:border-zinc-850 rounded-2xl p-4">
                          <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Prediksi Arus Kas (Next Month)</h4>
                          <div className="grid grid-cols-2 gap-2 mt-3 text-center">
                            <div className="bg-zinc-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
                              <span className="text-[8px] font-bold text-zinc-400 uppercase">Saran Investasi</span>
                              <p className="text-xs font-black text-emerald-500 mt-1">Sangat Aman</p>
                            </div>
                            <div className="bg-zinc-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
                              <span className="text-[8px] font-bold text-zinc-400 uppercase">Stabilitas Finansial</span>
                              <p className="text-xs font-black text-violet-500 mt-1">94/100</p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="goals"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4 text-xs"
                  >
                    {!aiConsents.analyzeData ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <AlertCircle className="w-8 h-8 text-zinc-400 mb-2" />
                        <p className="text-[11px] text-zinc-400">Persetujuan AI nonaktif. Aktifkan persetujuan privasi terlebih dahulu.</p>
                      </div>
                    ) : (
                      <>
                        <div className="bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 rounded-2xl p-4">
                          <span className="text-[8px] bg-violet-600/10 text-violet-600 dark:text-violet-400 font-black px-1.5 py-0.5 rounded">Rencana Pencapaian Goals</span>
                          <h4 className="font-bold text-zinc-900 dark:text-white mt-2">Strategi Goal: &quot;Dana Laptop&quot;</h4>
                          <p className="text-[10px] text-zinc-550 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
                            Tersisa Rp 3.000.000 lagi untuk mencapai target Rp 15.000.000 sebelum deadline Agustus 2026.
                          </p>
                          <div className="mt-3 text-[10px] text-zinc-550 dark:text-zinc-450 font-semibold space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-2.5">
                            <p className="flex items-start gap-1">
                              <span className="text-violet-500">•</span> Sisihkan bonus atau sisa kas bulanan sebesar Rp 1.500.000 per bulan selama 2 bulan ke depan.
                            </p>
                            <p className="flex items-start gap-1">
                              <span className="text-violet-500">•</span> Hubungkan tugas &quot;Uji coba portofolio UI&quot; dengan target pencapaian agar termotivasi menyelesaikannya.
                            </p>
                          </div>
                        </div>

                        {goals.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Persentase Sukses Target</h4>
                            {goals.slice(0, 3).map((g) => {
                              const pct = (g.currentAmount / g.targetAmount) * 100
                              return (
                                <div key={g.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                                  <div className="flex justify-between font-bold text-[10px] text-zinc-650 dark:text-zinc-350">
                                    <span className="truncate max-w-[120px]">{g.name}</span>
                                    <span>{pct.toFixed(0)}%</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-zinc-150 dark:bg-zinc-850 rounded-full mt-1.5 overflow-hidden">
                                    <div className="h-full bg-violet-600 rounded-full" style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
