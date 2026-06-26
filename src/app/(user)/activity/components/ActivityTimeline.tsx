"use client"

import { AnimatePresence } from "framer-motion"
import ActivityLogItem from "./ActivityLogItem"
import type { UnifiedLog } from "../types"

interface Props {
  logs: UnifiedLog[]
}

export default function ActivityTimeline({ logs }: Props) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
      <div className="relative pl-6 border-l border-zinc-150 dark:border-zinc-850 space-y-6">
        <AnimatePresence mode="popLayout">
          {logs.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 text-xs font-semibold">
              Tidak ada riwayat log ditemukan untuk filter ini.
            </div>
          ) : (
            logs.map((log) => (
              <ActivityLogItem key={log.id} log={log} />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
