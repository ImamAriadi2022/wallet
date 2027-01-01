"use client"

import { useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Settings, Globe, ImageIcon, FileText, MessageSquare, Download, HelpCircle, Star, Save, Loader2,
} from "lucide-react"
import { useApp } from "@/context/AppContext"
import CMSHeroTab from "./CMSHeroTab"
import CMSFeaturesTab from "./CMSFeaturesTab"
import CMSPhilosophyTab from "./CMSPhilosophyTab"
import CMSDeveloperTab from "./CMSDeveloperTab"
import CMSDownloadTab from "./CMSDownloadTab"
import CMSContactTab from "./CMSContactTab"
import CMSFAQTab from "./CMSFAQTab"
import CMSTestimonialTab from "./CMSTestimonialTab"

type CMSTab = "hero" | "features" | "philosophy" | "developer" | "download" | "contact" | "faq" | "testimonials"

const cmsTabs: { id: CMSTab; label: string; icon: React.ReactNode }[] = [
  { id: "hero", label: "Hero", icon: <Globe className="w-4 h-4" /> },
  { id: "features", label: "Features", icon: <ImageIcon className="w-4 h-4" /> },
  { id: "philosophy", label: "Philosophy", icon: <FileText className="w-4 h-4" /> },
  { id: "developer", label: "Developer", icon: <FileText className="w-4 h-4" /> },
  { id: "download", label: "Download", icon: <Download className="w-4 h-4" /> },
  { id: "contact", label: "Contact", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "faq", label: "FAQ", icon: <HelpCircle className="w-4 h-4" /> },
  { id: "testimonials", label: "Testimonials", icon: <Star className="w-4 h-4" /> },
]

export default function CMSPage() {
  const [activeTab, setActiveTab] = useState<CMSTab>("hero")
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { saveLandingContent, isSaving } = useApp()

  const handleSave = useCallback(async () => {
    setError(null)
    const res = await saveLandingContent()
    if (res.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      setError(res.error || 'Gagal menyimpan')
      clearTimeout(errorTimer.current)
      errorTimer.current = setTimeout(() => setError(null), 4000)
    }
  }, [saveLandingContent])

  const renderTab = () => {
    switch (activeTab) {
      case "hero":
        return <CMSHeroTab />
      case "features":
        return <CMSFeaturesTab />
      case "philosophy":
        return <CMSPhilosophyTab />
      case "developer":
        return <CMSDeveloperTab />
      case "download":
        return <CMSDownloadTab />
      case "contact":
        return <CMSContactTab />
      case "faq":
        return <CMSFAQTab />
      case "testimonials":
        return <CMSTestimonialTab />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-violet-400" />
          <h2 className="text-xl font-bold">Landing Page CMS</h2>
        </div>
        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 text-emerald-400 text-sm font-medium"
            >
              <Save className="w-4 h-4" />
              Tersimpan
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-2">
        {cmsTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? "bg-violet-600 text-[var(--text-primary)] shadow-lg shadow-violet-600/20"
                : "bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
        >
          {renderTab()}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-end gap-4">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="text-red-400 text-sm font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 nx-btn-primary nx-btn-primary-glow text-white px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  )
}
