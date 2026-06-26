"use client"

import { CheckSquare, X, Sparkles } from "lucide-react"
import { GoalMilestone as GoalMilestoneType } from "@/types"

interface GoalMilestonesProps {
  milestones: GoalMilestoneType[]
  goalId: string
  onToggleMilestone: (goalId: string, milestoneId: string) => void
  onDeleteMilestone: (goalId: string, milestoneId: string) => void
  onAddMilestone: (goalId: string) => void
  onTriggerAIRoadmap: (goalId: string) => void
  newMilestoneTitle: string
  setNewMilestoneTitle: (v: string) => void
}

export default function GoalMilestones({
  milestones,
  goalId,
  onToggleMilestone,
  onDeleteMilestone,
  onAddMilestone,
  onTriggerAIRoadmap,
  newMilestoneTitle,
  setNewMilestoneTitle,
}: GoalMilestonesProps) {
  return (
    <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
          <CheckSquare className="w-3 h-3 text-violet-500" /> Milestones Checklist
        </span>
        <button
          type="button"
          onClick={() => onTriggerAIRoadmap(goalId)}
          className="text-[9px] font-black text-violet-600 dark:text-violet-400 hover:text-violet-500 flex items-center gap-0.5"
        >
          <Sparkles className="w-2.5 h-2.5 text-violet-500" />
          <span>✨ Buat Roadmap AI</span>
        </button>
      </div>

      <div className="space-y-1.5">
        {milestones.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 group">
            <label className="flex items-center gap-2 text-[10px] font-semibold text-zinc-650 dark:text-zinc-350 cursor-pointer flex-1">
              <input
                type="checkbox"
                checked={m.completed}
                onChange={() => onToggleMilestone(goalId, m.id)}
                className="rounded text-violet-600 focus:ring-violet-500 w-3.5 h-3.5 border-zinc-300 dark:border-zinc-800"
              />
              <span className={m.completed ? "line-through text-zinc-450" : ""}>{m.title}</span>
            </label>
            <button
              onClick={() => onDeleteMilestone(goalId, m.id)}
              className="text-zinc-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 cursor-pointer animate-fade-in"
              title="Hapus Milestone"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-1 pt-1.5">
        <input
          type="text"
          placeholder="Milestone Baru..."
          value={newMilestoneTitle}
          onChange={(e) => setNewMilestoneTitle(e.target.value)}
          className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-[10px] font-medium dark:text-white outline-none"
        />
        <button
          onClick={() => onAddMilestone(goalId)}
          className="bg-violet-600 text-white rounded-lg px-2.5 text-[9px] font-bold"
        >
          Tambah
        </button>
      </div>
    </div>
  )
}
