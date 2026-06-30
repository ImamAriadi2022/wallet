"use client"

import { motion } from "framer-motion"
import { Plane } from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
}

interface TripEmptyStateProps {
  onAddTrip?: () => void
}

export default function TripEmptyState({ onAddTrip }: TripEmptyStateProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
        <Plane className="w-16 h-16 mb-4 text-zinc-300 dark:text-zinc-600" />
        <h3 className="text-xl font-bold text-zinc-600 dark:text-zinc-400 mb-2">Belum ada perjalanan</h3>
        <p className="text-sm mb-6">Buat perjalanan pertama Anda untuk mulai merencanakan petualangan.</p>
        <button
          onClick={onAddTrip}
          className="flex items-center gap-1.5 px-5 py-3 rounded-2xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
        >
          Rencanakan Trip Baru
        </button>
      </div>
    </motion.div>
  )
}
