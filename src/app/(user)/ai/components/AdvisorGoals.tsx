"use client"

import { motion } from "framer-motion"
import { AlertCircle } from "lucide-react"
import type { Goal } from "@/types"

interface Props {
  isConsented: boolean
  goals: Goal[]
}

export default function AdvisorGoals({ isConsented, goals }: Props) {
  if (!isConsented) {
    return (
      <motion.div
        key="goals"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center py-10 text-center"
      >
        <AlertCircle className="w-8 h-8 text-zinc-400 mb-2" />
        <p className="text-[11px] text-zinc-400">Persetujuan AI nonaktif. Aktifkan persetujuan privasi terlebih dahulu.</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      key="goals"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-4 text-xs"
    >
      <div className="bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 rounded-2xl p-4">
        <span className="text-[8px] bg-violet-600/10 text-violet-600 dark:text-violet-400 font-black px-1.5 py-0.5 rounded">Rencana Pencapaian Goals</span>
        <h4 className="font-bold text-zinc-900 dark:text-white mt-2">Strategi Goal: &quot;Dana Laptop&quot;</h4>
        <p className="text-[10px] text-zinc-550 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
          Tersisa Rp 3.000.000 lagi untuk mencapai target Rp 15.000.000 sebelum deadline Agustus 2026.
        </p>
        <div className="mt-3 text-[10px] text-zinc-550 dark:text-zinc-450 font-semibold space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-2.5">
          <p className="flex items-start gap-1">
            <span className="text-violet-500">&bull;</span> Sisihkan bonus atau sisa kas bulanan sebesar Rp 1.500.000 per bulan selama 2 bulan ke depan.
          </p>
          <p className="flex items-start gap-1">
            <span className="text-violet-500">&bull;</span> Hubungkan tugas &quot;Uji coba portofolio UI&quot; dengan target pencapaian agar termotivasi menyelesaikannya.
          </p>
        </div>
      </div>

      {goals.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Persentase Sukses Target</h4>
          {goals.slice(0, 3).map((g) => {
            const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0
            const barWidth = Math.max(0, Math.min(pct, 100))
            const displayPct = isNaN(pct) ? 0 : pct
            return (
              <div key={g.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                <div className="flex justify-between font-bold text-[10px] text-zinc-650 dark:text-zinc-350">
                  <span className="truncate max-w-[120px]">{g.name}</span>
                  <span>{displayPct.toFixed(0)}%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-150 dark:bg-zinc-850 rounded-full mt-1.5 overflow-hidden">
                  <div className="h-full bg-violet-600 rounded-full" style={{ width: `${barWidth}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
