"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { History, Shield, Info, Database, Calendar, Clock, Filter, Brain, Sparkles, Wallet, ListTodo, FolderKanban } from "lucide-react"

interface UnifiedLog {
  id: string
  type: "FINANCE" | "TASK" | "PROJECT" | "SOCIAL" | "TRAVEL" | "AI_ACCESS"
  title: string
  description: string
  timestamp: string
  accessedData?: string[]
}

export default function ActivityPage() {
  const { activities, aiAccessHistory } = useApp()
  const [filterType, setFilterType] = useState<"ALL" | "USER_OPS" | "AI_AUDIT">("ALL")

  // Assemble user activities and AI access history into a unified log list
  const userLogs: UnifiedLog[] = activities.map((act) => ({
    id: act.id,
    type: act.type,
    title: act.title,
    description: act.description,
    timestamp: act.timestamp
  }))

  const auditLogs: UnifiedLog[] = aiAccessHistory.map((audit) => ({
    id: audit.id,
    type: "AI_ACCESS" as const,
    title: audit.action,
    description: `NEXAI AI Engine memproses data Anda.`,
    timestamp: audit.timestamp,
    accessedData: audit.accessedData
  }))

  const combinedLogs = [...userLogs, ...auditLogs].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  )

  const filteredLogs = combinedLogs.filter((log) => {
    if (filterType === "ALL") return true
    if (filterType === "USER_OPS") return log.type !== "AI_ACCESS"
    if (filterType === "AI_AUDIT") return log.type === "AI_ACCESS"
    return true
  })

  const getLogColor = (type: string) => {
    switch (type) {
      case "FINANCE": return "bg-emerald-500 text-emerald-500"
      case "TASK": return "bg-violet-500 text-violet-500"
      case "PROJECT": return "bg-blue-500 text-blue-500"
      case "SOCIAL": return "bg-pink-500 text-pink-500"
      case "TRAVEL": return "bg-amber-500 text-amber-500"
      case "AI_ACCESS": return "bg-fuchsia-500 text-fuchsia-500"
      default: return "bg-zinc-500 text-zinc-500"
    }
  }

  const getLogIcon = (type: string) => {
    switch (type) {
      case "FINANCE": return <Wallet className="w-3.5 h-3.5" />
      case "TASK": return <ListTodo className="w-3.5 h-3.5" />
      case "PROJECT": return <FolderKanban className="w-3.5 h-3.5" />
      case "AI_ACCESS": return <Brain className="w-3.5 h-3.5" />
      default: return <Database className="w-3.5 h-3.5" />
    }
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <History className="w-7 h-7 text-violet-500" />
            Pusat Aktivitas & Audit Privasi
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
            Monitor semua perubahan sistem secara transparan, termasuk audit log piringan data yang diakses oleh kecerdasan AI.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2 bg-zinc-100 dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl self-start sm:self-center">
          <button
            onClick={() => setFilterType("ALL")}
            className={`px-3 py-1.8 rounded-lg text-[10px] font-bold transition-all ${
              filterType === "ALL" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterType("USER_OPS")}
            className={`px-3 py-1.8 rounded-lg text-[10px] font-bold transition-all ${
              filterType === "USER_OPS" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Operasi Pengguna
          </button>
          <button
            onClick={() => setFilterType("AI_AUDIT")}
            className={`px-3 py-1.8 rounded-lg text-[10px] font-bold transition-all ${
              filterType === "AI_AUDIT" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-850"
            }`}
          >
            Audit Akses AI
          </button>
        </div>
      </div>

      {/* Info Warning */}
      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed font-semibold text-zinc-650 dark:text-zinc-400">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <p>
          <span className="text-zinc-900 dark:text-white font-bold">Transparansi Audit:</span> Sesuai standar NEXAI Privacy-First, setiap pemanggilan model AI diwajibkan mencatat kategori data yang diakses. Data keuangan Anda dienkripsi lokal dan admin tidak memiliki akses untuk membacanya.
        </p>
      </div>

      {/* Activity Timeline Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <div className="relative pl-6 border-l border-zinc-150 dark:border-zinc-850 space-y-6">
          <AnimatePresence mode="popLayout">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-10 text-zinc-500 text-xs font-semibold">
                Tidak ada riwayat log ditemukan untuk filter ini.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <motion.div
                  key={log.id}
                  layoutId={`log-${log.id}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative group"
                >
                  {/* Circle Timeline Dot */}
                  <div className={`absolute left-[-29.5px] top-1 w-4 h-4 rounded-full border-4 border-white dark:border-zinc-900 flex items-center justify-center shadow transition-transform group-hover:scale-110 ${getLogColor(log.type)}`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-zinc-50 dark:bg-zinc-950/40 hover:bg-zinc-100/50 dark:hover:bg-zinc-950/80 border border-zinc-100 dark:border-zinc-850/60 p-4 rounded-2xl transition-all">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900 dark:text-white">{log.title}</span>
                        <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded tracking-wide ${
                          log.type === "AI_ACCESS" 
                            ? "bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-500" 
                            : "bg-zinc-200/50 dark:bg-zinc-850 text-zinc-500 dark:text-zinc-400"
                        }`}>
                          {log.type}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-zinc-550 dark:text-zinc-400 mt-1 font-semibold leading-relaxed">
                        {log.description}
                      </p>

                      {/* Display accessed data properties for AI Access audit logs */}
                      {log.accessedData && log.accessedData.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                          <span className="text-[8px] uppercase font-bold text-zinc-400">Data Diakses:</span>
                          {log.accessedData.map((dataField, idx) => (
                            <span key={idx} className="bg-zinc-100 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-400 px-1.5 py-0.5 rounded text-[8px] font-bold">
                              {dataField}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-zinc-450 dark:text-zinc-400 font-bold flex items-center gap-1 shrink-0 self-start sm:self-center">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{log.timestamp}</span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
