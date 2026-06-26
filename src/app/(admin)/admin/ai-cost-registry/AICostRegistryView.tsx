"use client"
import AdminAIConfig from "./components/AdminAIConfig"
import AdminPrompts from "./components/AdminPrompts"
import AdminLearningDataset from "./components/AdminLearningDataset"

export default function AICostRegistryView() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider">AI Governance Console</h2>
        <p className="text-xs text-zinc-400 mt-1">Mengelola Prompt Registry (tanpa hardcoding) dan monitoring AI Cost Center.</p>
      </div>
      <AdminAIConfig />
      <AdminPrompts />
      <AdminLearningDataset />
    </div>
  )
}
