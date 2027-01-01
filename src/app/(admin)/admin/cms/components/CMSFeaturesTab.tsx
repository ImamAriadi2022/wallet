"use client"

import type { LandingFeature } from "@/types"
import { useApp } from "@/context/AppContext"
import { Plus, Trash2 } from "lucide-react"

const inputClass = "w-full bg-[var(--surface-secondary)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-[var(--text-secondary)] mb-1.5 block"
const sectionClass = "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6"

export default function CMSFeaturesTab() {
  const { landingContent, updateLandingFeature, addLandingFeature, deleteLandingFeature } = useApp()

  return (
    <div>
      {landingContent.features.map((f) => (
        <div key={f.id} className={sectionClass}>
          <div className="flex items-start justify-between mb-4">
            <h4 className="font-bold">{f.title}</h4>
            <button
              onClick={() => deleteLandingFeature(f.id)}
              className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className={labelClass}>Title</label>
              <input
                className={inputClass}
                value={f.title}
                onChange={(e) => updateLandingFeature(f.id, { title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                className={inputClass}
                value={f.description}
                onChange={(e) => updateLandingFeature(f.id, { description: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                value={f.category}
                onChange={(e) => updateLandingFeature(f.id, { category: e.target.value as LandingFeature["category"] })}
              >
                <option value="Productivity">Productivity</option>
                <option value="Finance">Finance</option>
                <option value="Collaboration">Collaboration</option>
                <option value="Privacy">Privacy</option>
                <option value="AI Assistance">AI Assistance</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Image URL</label>
              <input
                className={inputClass}
                value={f.imageUrl}
                onChange={(e) => updateLandingFeature(f.id, { imageUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Benefits (one per line)</label>
              <textarea
                rows={4}
                className={inputClass}
                value={f.benefits.join("\n")}
                onChange={(e) => updateLandingFeature(f.id, { benefits: e.target.value.split("\n").filter(Boolean) })}
              />
            </div>
          </div>
        </div>
      ))}
      <button
        onClick={() =>
          addLandingFeature({
            id: `f-${Date.now()}`,
            category: "Productivity",
            title: "Feature Baru",
            description: "Deskripsi fitur",
            imageUrl: "/screenshots/default.png",
            benefits: ["Benefit 1", "Benefit 2"],
          })
        }
        className="flex items-center gap-2 px-4 py-2.5 bg-[var(--surface-secondary)] border border-dashed border-[var(--border)] rounded-xl text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-violet-500/30 transition-colors w-full justify-center"
      >
        <Plus className="w-4 h-4" />
        Tambah Feature
      </button>
    </div>
  )
}
