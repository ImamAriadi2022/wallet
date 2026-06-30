"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Send } from "lucide-react"
import { Goal } from "@/types"

interface GoalAIPanelProps {
  goal: Goal | null
  onClose: () => void
  onSave: () => void
  aiMilestone1: string
  aiMilestone2: string
  aiMilestone3: string
  setAiMilestone1: (v: string) => void
  setAiMilestone2: (v: string) => void
  setAiMilestone3: (v: string) => void
  aiRevisionReason: string
  setAiRevisionReason: (v: string) => void
}

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

export default function GoalAIPanel({
  goal,
  onClose,
  onSave,
  aiMilestone1,
  aiMilestone2,
  aiMilestone3,
  setAiMilestone1,
  setAiMilestone2,
  setAiMilestone3,
  aiRevisionReason,
  setAiRevisionReason,
}: GoalAIPanelProps) {
  if (!goal) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <motion.div
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl z-10 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
              <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                NEXAI Roadmap Milestones Target
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs font-semibold">
            <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Milestones AI Roadmap (Dapat Diedit):</span>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 1</label>
                <input
                  type="text"
                  value={aiMilestone1}
                  onChange={(e) => setAiMilestone1(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 2</label>
                <input
                  type="text"
                  value={aiMilestone2}
                  onChange={(e) => setAiMilestone2(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 3</label>
                <input
                  type="text"
                  value={aiMilestone3}
                  onChange={(e) => setAiMilestone3(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
                Mengapa Anda Merevisi Rencana Roadmap Ini? (Untuk AI Learning)
              </label>
              <input
                type="text"
                placeholder="Misal: Saya ingin menyesuaikan tenggat waktu pencapaian..."
                value={aiRevisionReason}
                onChange={(e) => setAiRevisionReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 focus:outline-none dark:text-white"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-3 text-xs">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
            >
              Batal
            </button>
            <button
              onClick={onSave}
              className="flex-1 py-2.5 nx-btn-primary-solid text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Simpan Roadmap &amp; Umpan Balik AI
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
