"use client"

import { Bell } from "lucide-react"

export default function SettingsNotification() {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4">
      <Bell className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto" />
      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Pengaturan Notifikasi</h3>
      <p className="text-xs text-zinc-500">Fitur pengaturan notifikasi akan segera tersedia.</p>
    </div>
  )
}
