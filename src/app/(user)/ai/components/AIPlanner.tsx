"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { Sparkles, Brain, Send, RefreshCw, Plus, CheckCircle } from "lucide-react"
import type { RoadmapPhase } from "../types"

export default function AIPlanner() {
  const { aiConsents, verifyAIQuota, incrementAIUsage, addProject, addTask } = useApp()
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedProjectName, setGeneratedProjectName] = useState("")
  const [generatedRoadmap, setGeneratedRoadmap] = useState<RoadmapPhase[]>([])
  const [importSuccess, setImportSuccess] = useState(false)

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    if (!verifyAIQuota("project_milestone")) return
    incrementAIUsage("project_milestone")

    setIsGenerating(true)
    setImportSuccess(false)
    setGeneratedRoadmap([])

    const projName = prompt.length > 30 ? prompt.slice(0, 30) + "..." : prompt
    setGeneratedProjectName(projName)

    const res = await apiClient.post<{ result?: string }>("/api/ai/execute", { feature: "GOAL_ROADMAP", input: prompt })
    if (res.success && res.data?.result) {
      try {
        const parsed = JSON.parse(res.data.result)
        if (Array.isArray(parsed)) setGeneratedRoadmap(parsed)
      } catch {
        setGeneratedRoadmap([])
      }
    }
    setIsGenerating(false)
  }

  const handleImportToWorkspace = () => {
    if (!generatedProjectName || !generatedRoadmap?.length) return

    const newProjectId = `proj-${Date.now()}`
    addProject({
      id: newProjectId,
      name: `AI: ${generatedProjectName}`,
      description: `Rencana kerja yang dibuat secara otomatis oleh NEXAI Planner berdasarkan prompt: "${prompt}"`,
      progress: 0,
      status: "PLANNING" as const,
      color: "#8b5cf6",
    })

    generatedRoadmap.forEach((phase, pIdx) => {
      phase.tasks.forEach((taskTitle, tIdx) => {
        addTask({
          id: `tsk-ai-${pIdx}-${tIdx}-${Date.now()}`,
          title: taskTitle,
          description: `${phase.title}: ${phase.description}`,
          priority: pIdx === 0 ? ("HIGH" as const) : ("MEDIUM" as const),
          status: pIdx === 0 ? ("TODO" as const) : ("TODO" as const),
          dueDate: new Date(Date.now() + (pIdx + 1) * 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          labels: [
            { id: `label-ai-${Date.now()}`, name: "AI Generated", color: "#8b5cf6" },
            { id: `label-proj-${Date.now()}`, name: generatedProjectName, color: "#6366f1" },
          ],
          projectId: newProjectId,
        })
      })
    })

    setImportSuccess(true)
  }

  const disabled = !aiConsents.analyzeData

  return (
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

      <form onSubmit={handleGenerateRoadmap} className="flex gap-2">
        <input
          type="text"
          placeholder='Contoh: "Bangun aplikasi ParkFinder v1.0" atau "Persiapan ujian TOEFL 600"'
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={disabled || isGenerating}
          className={`flex-1 bg-zinc-50 dark:bg-zinc-950 border text-xs font-medium px-4 py-3 rounded-xl outline-none transition-colors ${
            disabled
              ? "border-zinc-200 dark:border-zinc-800 cursor-not-allowed opacity-50"
              : "border-zinc-200 dark:border-zinc-800 focus:border-violet-500 dark:text-white"
          }`}
        />
        <button
          type="submit"
          disabled={disabled || isGenerating || !prompt.trim()}
          className="nx-btn-primary-solid disabled:bg-zinc-300 dark:disabled:bg-zinc-800 text-white rounded-xl px-4 flex items-center justify-center transition-colors disabled:text-zinc-500 font-bold text-xs cursor-pointer"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>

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
                  className="flex items-center gap-1 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-950/80 px-3.5 py-1.8 rounded-xl text-xs font-bold border border-violet-100 dark:border-violet-900/50 transition-all cursor-pointer"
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

            <div className="relative pl-6 border-l border-zinc-150 dark:border-zinc-800 space-y-6">
              {generatedRoadmap.map((phase, pIdx) => (
                <div key={pIdx} className="relative">
                  <div className="absolute left-[-29.5px] top-1 w-4 h-4 rounded-full bg-violet-600 border-4 border-white dark:border-zinc-900 flex items-center justify-center shadow" />
                  <div>
                    <h5 className="text-xs font-bold text-zinc-900 dark:text-white">{phase.title}</h5>
                    <p className="text-[10px] text-zinc-450 mt-0.5">{phase.description}</p>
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
  )
}
