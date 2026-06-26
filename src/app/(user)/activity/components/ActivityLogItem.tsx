"use client"

import { motion } from "framer-motion"
import { Clock } from "lucide-react"
import type { UnifiedLog } from "../types"

interface Props {
  log: UnifiedLog
}

function getLogColor(type: string) {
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

export default function ActivityLogItem({ log }: Props) {
  return (
    <motion.div
      layoutId={`log-${log.id}`}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="relative group"
    >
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
  )
}
