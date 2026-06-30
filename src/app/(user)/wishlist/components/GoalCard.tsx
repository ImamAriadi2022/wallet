"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  Target, Heart, Monitor, Plane, Bike, Shield, Briefcase, GraduationCap,
  Calendar, ChevronDown, ChevronUp, Link2, ListTodo,
  Sparkles, Edit2, Upload
} from "lucide-react"
import { Goal } from "@/types"
import { formatDate } from "@/lib/formatter"
import GoalProgressBar from "./GoalProgressBar"
import GoalMilestones from "./GoalMilestones"

const iconMap: Record<string, React.ElementType> = {
  heart: Heart,
  monitor: Monitor,
  plane: Plane,
  bike: Bike,
  shield: Shield,
  target: Target,
  briefcase: Briefcase,
  graduation: GraduationCap,
}

interface GoalCardProps {
  goal: Goal & { currentValue: number; targetValue: number }
  isExpanded: boolean
  progress: number
  remaining: number
  isDone: boolean
  onToggleExpand: () => void
  onToggleMilestone: (goalId: string, milestoneId: string) => void
  onAddMilestone: (goalId: string) => void
  onDeleteMilestone: (goalId: string, milestoneId: string) => void
  onShareGoal: (goal: Goal) => void
  onCompressAndSetImage: (file: File, callback: (base64: string) => void) => void
  newMilestoneTitle: string
  setNewMilestoneTitle: (v: string) => void
  showProgressModal: string | null
  setShowProgressModal: (v: string | null) => void
  progressAmount: string
  setProgressAmount: (v: string) => void
  onComplete: () => void
}

export default function GoalCard({
  goal,
  isExpanded,
  progress,
  remaining,
  isDone,
  onToggleExpand,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onShareGoal,
  onCompressAndSetImage,
  newMilestoneTitle,
  setNewMilestoneTitle,
  onComplete,
}: GoalCardProps) {
  const specificIcon = goal.icon ? iconMap[goal.icon] : Target
  const IconComponent = specificIcon || Target

  return (
    <div
      className={`bg-white dark:bg-zinc-900 rounded-3xl p-5 shadow-sm border transition-all flex flex-col justify-between space-y-4 relative ${
        isDone
          ? "border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5"
          : "border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner"
            style={{
              backgroundColor: `${goal.color || "#7c3aed"}15`,
              color: goal.color || "#7c3aed",
              borderColor: `${goal.color || "#7c3aed"}30`,
            }}
          >
            <IconComponent className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-zinc-105 dark:bg-zinc-950 border border-zinc-200 text-zinc-500">
              {goal.category || "OTHER"}
            </span>
            <span className="text-xs font-black text-zinc-900 dark:text-white">
              {progress.toFixed(0)}%
            </span>
          </div>
        </div>

        <h3 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
          {goal.title}
        </h3>
      </div>

      <GoalProgressBar progress={Math.max(0, Math.min(progress, 100))} color={goal.color || "#7c3aed"} />

      <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
        <div className="flex justify-between text-[10px]">
          <span className="text-zinc-400 font-semibold">Tercapai</span>
          <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
            {progress.toFixed(0)}%
          </span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span className="text-zinc-400 font-semibold">Sasaran</span>
          <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
            100%
          </span>
        </div>
        {!isDone && (
          <div className="flex justify-between text-[10px]">
            <span className="text-zinc-400 font-semibold">Sisa</span>
            <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
              {remaining.toFixed(0)}%
            </span>
          </div>
        )}

        {goal.targetDate && (
          <div className="flex items-center gap-1 text-[9px] text-zinc-400 mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span>Target: {formatDate(goal.targetDate)}</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-850 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onToggleExpand}
            className="flex-1 py-1 text-[9px] font-black uppercase text-zinc-500 dark:text-zinc-400 hover:text-violet-500 flex items-center justify-center gap-1 transition-all"
          >
            <span>Milestones &amp; Detail ({ (goal.milestones || []).length })</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {!isDone ? (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onComplete()
              }}
              className="px-3.5 py-1 text-[9px] font-black uppercase bg-violet-650 hover:bg-violet-750 text-white rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <span>Selesai</span>
            </button>
          ) : (
            <button
              onClick={() => onShareGoal(goal)}
              className="px-3 py-1 text-[9px] font-black uppercase bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-405 border border-emerald-500/20 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
              <span>Bagikan</span>
            </button>
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden space-y-4 pt-2"
            >
              <GoalMilestones
                milestones={goal.milestones || []}
                goalId={goal.id}
                onToggleMilestone={onToggleMilestone}
                onDeleteMilestone={onDeleteMilestone}
                onAddMilestone={onAddMilestone}
                newMilestoneTitle={newMilestoneTitle}
                setNewMilestoneTitle={setNewMilestoneTitle}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
