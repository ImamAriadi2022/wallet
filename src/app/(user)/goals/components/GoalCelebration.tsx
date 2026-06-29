"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Trophy, Sparkles } from "lucide-react"
import { Goal } from "@/types"

interface GoalCelebrationProps {
  goal: Goal | null
  onClose: () => void
  onShare: (goal: Goal) => void
}

export default function GoalCelebration({ goal, onClose, onShare }: GoalCelebrationProps) {
  if (!goal) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: typeof window !== 'undefined' ? window.innerWidth / 2 : 200,
                y: typeof window !== 'undefined' ? window.innerHeight + 50 : 600,
                scale: Math.random() * 0.6 + 0.4,
                rotate: 0,
                opacity: 1
              }}
              animate={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 400),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight / 2 : 200) - 100,
                rotate: Math.random() * 360 * 3,
                opacity: [1, 1, 0]
              }}
              transition={{
                duration: Math.random() * 2 + 2,
                ease: "easeOut",
                repeat: Infinity,
                repeatType: "loop"
              }}
              className="absolute w-3.5 h-3.5 rounded-full"
              style={{
                backgroundColor: ["#f43f5e", "#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"][i % 6]
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          className="bg-zinc-900 border border-zinc-800 w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl relative overflow-hidden space-y-6"
        >
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-20 blur-3xl pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${goal.color || "#8b5cf6"} 0%, transparent 70%)`
            }}
          />

          <div className="relative z-10 flex flex-col items-center gap-3">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg animate-bounce"
              style={{
                backgroundColor: `${goal.color || "#7c3aed"}15`,
                color: goal.color || "#7c3aed",
                borderColor: `${goal.color || "#7c3aed"}30`,
              }}
            >
              <Trophy className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-white tracking-tight uppercase">Sasaran Tercapai! 🏆</h3>
            <p className="text-xs text-zinc-450 font-bold max-w-xs">
              Selamat! Anda telah bekerja keras dan berhasil menyelesaikan seluruh target langkah untuk:
            </p>
            <div className="bg-zinc-950/60 border border-zinc-800 rounded-2xl py-3 px-4 font-black text-sm text-white w-full max-w-[280px]">
              {goal.title}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              onClick={() => onShare(goal)}
              className="w-full py-3 nx-btn-primary nx-btn-primary-glow text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>Pamerkan Keberhasilan</span>
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-750 text-zinc-400 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              Simpan & Tutup
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
