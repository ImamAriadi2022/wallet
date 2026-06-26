"use client"

import { useApp } from "@/context/AppContext"
import { Brain } from "lucide-react"
import AIConsentWarning from "./components/AIConsentWarning"
import AIPlanner from "./components/AIPlanner"
import AIAdvisor from "./components/AIAdvisor"

export default function AIView() {
  const { aiConsents, setAIConsent } = useApp()

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Brain className="w-7 h-7 text-violet-500 animate-pulse" />
            AI Intelligence Center
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Asisten cerdas pendukung produktivitas, pembuatan roadmap otomatis, dan advisor keuangan Anda.
          </p>
        </div>
      </div>

      {!aiConsents.analyzeData && (
        <AIConsentWarning onActivate={() => setAIConsent("analyzeData", true)} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AIPlanner />
        </div>
        <div className="lg:col-span-1 space-y-6">
          <AIAdvisor />
        </div>
      </div>
    </div>
  )
}
