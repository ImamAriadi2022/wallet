"use client"

import React, { useState } from "react"
import { Settings, User, Shield, Database, Sparkles, MessageSquareText } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import SettingsProfile from "./components/SettingsProfile"
import SettingsNotification from "./components/SettingsNotification"
import SettingsSecurity from "./components/SettingsSecurity"
import SettingsPrivacy from "./components/SettingsPrivacy"
import SettingsFeedback from "./components/SettingsFeedback"
import SettingsTheme from "./components/SettingsTheme"
import SettingsCurrency from "./components/SettingsCurrency"

const tabs = [
  { id: "umum", label: "Umum & Tampilan", icon: User },
  { id: "security", label: "Security Center", icon: Shield },
  { id: "privacy", label: "Privacy & Trust", icon: Database },
  { id: "flags", label: "Feature Flags", icon: Sparkles },
  { id: "feedback", label: "Feedback & Saran", icon: MessageSquareText },
] as const

type TabId = (typeof tabs)[number]["id"]

export default function PengaturanView() {
  const [activeTab, setActiveTab] = useState<TabId>("umum")

  const tabPanels: Record<TabId, React.ReactNode> = {
    umum: <SettingsProfile />,
    security: <SettingsSecurity />,
    privacy: <SettingsPrivacy />,
    flags: <SettingsTheme />,
    feedback: <SettingsFeedback />,
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="space-y-2">
        <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-violet-500" />
          Pengaturan Sistem
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Ubah konfigurasi akun, enkripsi database lokal, setujui audit AI, dan kelola Feature Flags.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-60 flex flex-row lg:flex-col gap-1.5 overflow-x-auto no-scrollbar border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 pb-3 lg:pb-0 lg:pr-6 shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? "bg-violet-600 text-white shadow-sm shadow-violet-600/10"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex-1 min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-6"
            >
              {tabPanels[activeTab]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
