"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Settings, User, Shield, Database, Palette, MessageSquareText, ArrowLeft } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import SettingsProfile from "./components/SettingsProfile"
import SettingsSecurity from "./components/SettingsSecurity"
import SettingsPrivacy from "./components/SettingsPrivacy"
import SettingsFeedback from "./components/SettingsFeedback"
import SettingsTheme from "./components/SettingsTheme"

const tabs = [
  { id: "umum", label: "Umum & Profil", icon: User },
  { id: "flags", label: "Tampilan & Tema", icon: Palette },
  { id: "security", label: "Keamanan", icon: Shield },
  { id: "privacy", label: "Privasi & Data", icon: Database },
  { id: "feedback", label: "Feedback & Saran", icon: MessageSquareText },
] as const

type TabId = (typeof tabs)[number]["id"]

export default function PengaturanView({ hideHeader = false }: { hideHeader?: boolean } = {}) {
  const [activeTab, setActiveTab] = useState<TabId>("umum")

  const tabPanels: Record<TabId, React.ReactNode> = {
    umum: <SettingsProfile />,
    security: <SettingsSecurity />,
    privacy: <SettingsPrivacy />,
    flags: <SettingsTheme />,
    feedback: <SettingsFeedback />,
  }

  return (
    <div className={hideHeader ? "space-y-6 pb-10 max-w-5xl mx-auto" : "min-h-screen lg:min-h-0 bg-[var(--background)] pb-12 lg:pb-10 max-w-5xl mx-auto"}>
      {!hideHeader && (
        <>
          {/* Mobile / Tablet Sticky Header */}
          <div className="lg:hidden sticky top-0 z-20 px-4 py-3.5 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)] flex items-center gap-3 mb-5">
            <Link
              href="/workspace"
              className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </Link>
            <div className="min-w-0">
              <h1 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">Pengaturan</h1>
              <p className="text-[12px] text-[var(--text-secondary)] leading-tight mt-0.5 truncate">Akun, tampilan, keamanan &amp; privasi</p>
            </div>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:block space-y-1 mb-6">
            <h2 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
              <Settings className="w-6 h-6 text-[var(--accent)]" strokeWidth={1.75} />
              Pengaturan
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              Kelola akun, tampilan Light/Dark/System, keamanan, dan privasi data Anda.
            </p>
          </div>
        </>
      )}

      <div className={hideHeader ? "flex flex-col lg:flex-row gap-6" : "px-4 lg:px-0 flex flex-col lg:flex-row gap-6"}>
        <div className="lg:w-56 flex flex-row lg:flex-col gap-1 overflow-x-auto no-scrollbar border-b lg:border-b-0 lg:border-r border-[var(--border)] pb-3 lg:pb-0 lg:pr-5 shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors whitespace-nowrap min-h-[38px] cursor-pointer ${
                  active
                    ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex-1 min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-4"
            >
              {tabPanels[activeTab]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
