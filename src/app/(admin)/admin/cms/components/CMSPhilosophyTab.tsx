"use client"

import type { LandingPhilosophy } from "@/types"
import { useApp } from "@/context/AppContext"

const inputClass = "w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors"
const labelClass = "text-xs font-medium text-zinc-400 mb-1.5 block"
const sectionClass = "bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 mb-6"

export default function CMSPhilosophyTab() {
  const { landingContent, updateLandingPhilosophy } = useApp()

  return (
    <div>
      {landingContent.philosophies.map((p) => (
        <div key={p.id} className={sectionClass}>
          <h4 className="font-bold mb-4">{p.title}</h4>
          <div className="space-y-3">
            <div>
              <label className={labelClass}>Title</label>
              <input
                className={inputClass}
                value={p.title}
                onChange={(e) => updateLandingPhilosophy(p.id, { title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={4}
                className={inputClass}
                value={p.description}
                onChange={(e) => updateLandingPhilosophy(p.id, { description: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Icon (Cpu, Shield, Lock, Brain, Wifi)</label>
              <input
                className={inputClass}
                value={p.icon}
                onChange={(e) => updateLandingPhilosophy(p.id, { icon: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
