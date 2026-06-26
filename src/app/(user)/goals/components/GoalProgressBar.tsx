"use client"

import { motion } from "framer-motion"

interface GoalProgressBarProps {
  progress: number
  color?: string
  gradient?: boolean
  className?: string
}

export default function GoalProgressBar({ progress, color, gradient, className = "" }: GoalProgressBarProps) {
  return (
    <div className={`w-full h-2 bg-zinc-100 dark:bg-zinc-950/60 rounded-full overflow-hidden border border-zinc-200/5 ${className}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className={`h-full rounded-full ${gradient ? "bg-gradient-to-r from-violet-600 to-indigo-500" : ""}`}
        style={!gradient && color ? { backgroundColor: color } : undefined}
      />
    </div>
  )
}
