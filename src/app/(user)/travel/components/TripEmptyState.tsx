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

export default function TripEmptyState() {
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
        <p className="text-sm">Buat perjalanan pertama Anda untuk mulai merencanakan petualangan.</p>
      </div>
    </motion.div>
  )
}
