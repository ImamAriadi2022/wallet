"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/context/AppContext"
import { History, Info } from "lucide-react"
import ActivityFilters from "./components/ActivityFilters"
import ActivityTimeline from "./components/ActivityTimeline"
import type { UnifiedLog } from "./types"

type FilterType = "ALL" | "USER_OPS" | "AI_AUDIT"

export default function ActivityView() {
  const { activities, aiAccessHistory } = useApp()
  const [filterType, setFilterType] = useState<FilterType>("ALL")

  const combinedLogs: UnifiedLog[] = useMemo(() => {
    const userLogs: UnifiedLog[] = activities.map((act) => ({
      id: act.id,
      type: act.type,
      title: act.title,
      description: act.description,
      timestamp: act.timestamp,
    }))

    const auditLogs: UnifiedLog[] = aiAccessHistory.map((audit) => ({
      id: audit.id,
      type: "AI_ACCESS" as const,
      title: audit.action,
      description: "NEXAI AI Engine memproses data Anda.",
      timestamp: audit.timestamp,
      accessedData: audit.accessedData,
    }))

    return [...userLogs, ...auditLogs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }, [activities, aiAccessHistory])

  const filteredLogs = useMemo(
    () => combinedLogs.filter((log) => {
      if (filterType === "ALL") return true
      if (filterType === "USER_OPS") return log.type !== "AI_ACCESS"
      if (filterType === "AI_AUDIT") return log.type === "AI_ACCESS"
      return true
    }),
    [combinedLogs, filterType]
  )

  return (
    <div className="space-y-8 pb-10">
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
        <ActivityFilters filterType={filterType} onChange={setFilterType} />
      </div>

      <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed font-semibold text-zinc-650 dark:text-zinc-400">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <p>
          <span className="text-zinc-900 dark:text-white font-bold">Transparansi Audit:</span> Sesuai standar NEXAI Privacy-First, setiap pemanggilan model AI diwajibkan mencatat kategori data yang diakses. Data keuangan Anda dienkripsi lokal dan admin tidak memiliki akses untuk membacanya.
        </p>
      </div>

      <ActivityTimeline logs={filteredLogs} />
    </div>
  )
}
