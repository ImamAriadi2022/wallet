"use client"

import { Bell } from "lucide-react"

export default function SettingsNotification() {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-8 text-center space-y-2.5 shadow-[var(--shadow-card)]">
      <Bell className="w-8 h-8 text-[var(--text-tertiary)] mx-auto" strokeWidth={1.5} />
      <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Pengaturan Notifikasi</h3>
      <p className="text-[13px] text-[var(--text-secondary)]">Fitur pengaturan notifikasi akan segera tersedia.</p>
    </div>
  )
}
