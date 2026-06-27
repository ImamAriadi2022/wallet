"use client"
import React from "react"
import { Terminal } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { PromptRegistry } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

export default function AdminPrompts() {
  const { promptRegistry, updatePrompt } = useApp()
  const [editingPromptKey, setEditingPromptKey] = React.useState<keyof PromptRegistry | null>(null)
  const [editingPromptValue, setEditingPromptValue] = React.useState("")

  const handleSavePrompt = (key: keyof PromptRegistry) => {
    updatePrompt(key, editingPromptValue)
    setEditingPromptKey(null)
  }

  return (
    <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
        <Terminal className={cn("w-4 h-4", colors.success.text)} />
        Prompt Registry Configuration
      </h3>

      <div className="space-y-4">
        {[
          { key: "goalRoadmap" as const, name: "Goal Roadmap Prompt", desc: "Template untuk memproses goals menjadi roadmap dan milestones." },
          { key: "taskBreakdown" as const, name: "Task Breakdown Prompt", desc: "Template memecah tugas Kanban menjadi sub-tugas tim developer." },
          { key: "travelPlanner" as const, name: "Travel Planner Prompt", desc: "Template merancang alokasi budget, checklist, dan agenda liburan." },
          { key: "wishlistPlanner" as const, name: "Wishlist Planner Prompt", desc: "Template simulator rencana menabung dan weekly target wishlist." },
          { key: "projectMilestone" as const, name: "Project Milestone Prompt", desc: "Template membuat timeline milestone fase siklus hidup proyek." },
        ].map((p) => {
          const isEditing = editingPromptKey === p.key
          return (
            <div key={p.key} className={cn("p-4.5 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
              <div className="flex justify-between items-center">
                <div>
                  <h4 className={cn("text-xs font-black", colors.text.inverse)}>{p.name}</h4>
                  <p className={cn("text-[9px] font-semibold", "text-zinc-550")}>{p.desc}</p>
                </div>

                {isEditing ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSavePrompt(p.key)}
                      className={cn("px-3 py-1 text-[10px] font-black transition-all", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button)}
                    >
                      Simpan
                    </button>
                    <button
                      onClick={() => setEditingPromptKey(null)}
                      className={cn("px-3 py-1 text-[10px] font-black transition-all", "bg-zinc-800 hover:bg-zinc-700", "text-zinc-405", radius.button)}
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditingPromptKey(p.key)
                      setEditingPromptValue(promptRegistry[p.key] || "")
                    }}
                    className={cn("px-3 py-1 text-[10px] font-black transition-all", "bg-zinc-800 hover:bg-zinc-750", "text-zinc-300", radius.button)}
                  >
                    Edit Prompt
                  </button>
                )}
              </div>

              {isEditing ? (
                <textarea
                  value={editingPromptValue}
                  onChange={(e) => setEditingPromptValue(e.target.value)}
                  rows={3}
                  className={cn("w-full p-3 text-xs font-semibold outline-none font-mono", colors.background.card, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
                />
              ) : (
                <pre className={cn("p-3 text-[10px] font-mono max-h-24 overflow-y-auto whitespace-pre-wrap", colors.background.card, colors.border.DEFAULT, radius.input, colors.text.secondary)}>
                  {promptRegistry[p.key]}
                </pre>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
