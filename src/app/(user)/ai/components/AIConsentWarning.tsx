"use client"

import { motion } from "framer-motion"
import { ShieldAlert } from "lucide-react"

interface Props {
  onActivate: () => void
}

export default function AIConsentWarning({ onActivate }: Props) {
  return (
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
        onClick={onActivate}
        className="text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 px-4 py-2 rounded-xl transition-all whitespace-nowrap self-start sm:self-center cursor-pointer"
      >
        Aktifkan Persetujuan AI
      </button>
    </motion.div>
  )
}
