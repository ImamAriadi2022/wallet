"use client"

import { Search, Filter, FolderDot } from "lucide-react"
import { Project } from "@/types"

interface TaskFiltersProps {
  searchQuery: string
  onSearchChange: (q: string) => void
  filterPriority: string
  onPriorityChange: (p: string) => void
  filterProject: string
  onProjectChange: (p: string) => void
  projects: Project[]
}

export default function TaskFilters({
  searchQuery,
  onSearchChange,
  filterPriority,
  onPriorityChange,
  filterProject,
  onProjectChange,
  projects,
}: TaskFiltersProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center">
      <div className="relative w-full md:flex-1">
        <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-405" />
        <input
          type="text"
          placeholder="Cari tugas..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-205 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
        <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-205 dark:border-zinc-800 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={filterPriority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-bold"
          >
            <option value="ALL">Semua Prioritas</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-955 px-3 py-1.5 rounded-xl border border-zinc-205 dark:border-zinc-800 w-full sm:w-auto">
          <FolderDot className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={filterProject}
            onChange={(e) => onProjectChange(e.target.value)}
            className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-bold"
          >
            <option value="ALL">Semua Proyek</option>
            <option value="NONE">Tanpa Proyek</option>
            {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Tasks project filter dropdown', { count: projects.length }); return null })()}
            {projects.map((p, idx) => {
              if (typeof console !== 'undefined') console.log('[RENDER] ProjectOption', { index: idx, id: p?.id, title: p?.title })
              return <option key={p?.id || idx} value={p?.id || ''}>{p?.title || '\u2014'}</option>
            })}
          </select>
        </div>
      </div>
    </div>
  )
}
