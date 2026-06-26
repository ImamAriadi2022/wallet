"use client"
import React from "react"
import { Terminal } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { PromptRegistry } from "@/types"

export default function AdminPrompts() {
  const { promptRegistry, updatePrompt } = useApp()
  const [editingPromptKey, setEditingPromptKey] = React.useState<keyof PromptRegistry | null>(null)
  const [editingPromptValue, setEditingPromptValue] = React.useState("")

  const handleSavePrompt = (key: keyof PromptRegistry) => {
    updatePrompt(key, editingPromptValue)
    setEditingPromptKey(null)
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
        <Terminal className="w-4 h-4 text-emerald-400" />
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
            <div key={p.key} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4.5 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="text-xs font-black text-white">{p.name}</h4>
                  <p className="text-[9px] text-zinc-550 font-semibold">{p.desc}</p>
                </div>

                {isEditing ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSavePrompt(p.key)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-xl text-[10px] font-black transition-all"
                    >
                      Simpan
                    </button>
                    <button
                      onClick={() => setEditingPromptKey(null)}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-405 px-3 py-1 rounded-xl text-[10px] font-black transition-all"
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
                    className="bg-zinc-800 hover:bg-zinc-750 text-zinc-300 px-3 py-1 rounded-xl text-[10px] font-black transition-all"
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
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl p-3 text-xs font-semibold outline-none text-white font-mono"
                />
              ) : (
                <pre className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-[10px] font-mono text-zinc-400 max-h-24 overflow-y-auto whitespace-pre-wrap">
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
