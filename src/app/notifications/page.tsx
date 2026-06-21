"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, Check, Trash2, ListTodo, Target, Users, AlertTriangle, Brain, Sparkles } from "lucide-react"

interface NotificationItem {
  id: string
  category: "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI"
  title: string
  description: string
  time: string
  unread: boolean
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: "1", category: "GOAL", title: "Target Dana Laptop Tercapai 80%", description: "Sedikit lagi! Saldo Dana Laptop saat ini Rp 12.000.000 dari target Rp 15.000.000.", time: "10 menit yang lalu", unread: true },
    { id: "2", category: "TEAM", title: "Rian Mengunggah Desain Figma Baru", description: "File 'UI_Wireframe_Mockups.fig' berhasil diunggah ke workspace Dev Team.", time: "1 jam yang lalu", unread: true },
    { id: "3", category: "AI", title: "Rekomendasi Keuangan Baru Tersedia", description: "NEXAI mendeteksi surplus kas Rp 2.500.000. Klik untuk melihat analisis optimalisasi tabungan.", time: "2 jam yang lalu", unread: true },
    { id: "4", category: "TASK", title: "Tugas Baru Ditugaskan Kepada Anda", description: "Tugas 'Desain landing page ParkFinder' ditambahkan ke backlog proyek Anda.", time: "1 hari yang lalu", unread: false },
    { id: "5", category: "FINANCE", title: "Tagihan Bulanan Terbayar", description: "Pengeluaran Rp 320.000 untuk 'IndiHome' berhasil didebit dari akun DANA.", time: "2 hari yang lalu", unread: false },
    { id: "6", category: "GOAL", title: "Goal Baru: Launch ParkFinder v1.0", description: "Goal kategori PROJECT baru berhasil ditambahkan ke rencana karir Anda.", time: "3 hari yang lalu", unread: false },
  ])

  const [activeCategory, setActiveCategory] = useState<"ALL" | "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI">("ALL")

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const handleToggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    )
  }

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const filteredNotifications = notifications.filter(
    (n) => activeCategory === "ALL" || n.category === activeCategory
  )

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "TASK":
        return <ListTodo className="w-4 h-4 text-violet-500" />
      case "GOAL":
        return <Target className="w-4 h-4 text-emerald-500" />
      case "TEAM":
        return <Users className="w-4 h-4 text-blue-500" />
      case "FINANCE":
        return <AlertTriangle className="w-4 h-4 text-amber-500" />
      case "AI":
        return <Brain className="w-4 h-4 text-pink-500" />
      default:
        return <Bell className="w-4 h-4 text-zinc-500" />
    }
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Bell className="w-7 h-7 text-violet-500" />
            Notifikasi Pusat
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
            Kelola pengingat tugas, pencapaian target keuangan, aktivitas kolaborasi tim, dan asisten AI.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl px-4 py-2.5 text-xs font-bold transition-all border border-zinc-250 dark:border-zinc-800"
          >
            <Check className="w-4 h-4" />
            <span>Tandai Semua Terbaca</span>
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: "ALL", label: "Semua Notifikasi" },
          { id: "TASK", label: "Tugas" },
          { id: "GOAL", label: "Target" },
          { id: "TEAM", label: "Aktivitas Tim" },
          { id: "FINANCE", label: "Keuangan" },
          { id: "AI", label: "Saran AI" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id as "ALL" | "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI")}
            className={`py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap relative ${
              activeCategory === tab.id
                ? "border-violet-600 text-violet-650 dark:text-violet-400"
                : "border-transparent text-zinc-500 hover:text-zinc-850 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <AnimatePresence mode="popLayout">
          {filteredNotifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center flex flex-col items-center justify-center"
            >
              <Bell className="w-10 h-10 text-zinc-300 mb-3" />
              <h4 className="text-sm font-bold text-zinc-950 dark:text-white">Kotak Masuk Bersih!</h4>
              <p className="text-[11px] text-zinc-400 mt-1">Tidak ada notifikasi aktif untuk kategori ini.</p>
            </motion.div>
          ) : (
            <div className="space-y-3.5">
              {filteredNotifications.map((notif) => (
                <motion.div
                  key={notif.id}
                  layoutId={`notif-${notif.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex items-start justify-between p-4 border rounded-2xl transition-all ${
                    notif.unread
                      ? "bg-violet-50/20 dark:bg-violet-950/10 border-violet-100 dark:border-violet-900/30"
                      : "bg-zinc-50/50 dark:bg-zinc-950/30 border-zinc-150 dark:border-zinc-850"
                  }`}
                >
                  <div className="flex gap-3.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                      notif.unread
                        ? "bg-white dark:bg-zinc-900 border-violet-100 dark:border-violet-900/40"
                        : "bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                    }`}>
                      {getCategoryIcon(notif.category)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug">{notif.title}</h4>
                        {notif.unread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-600" />
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-550 dark:text-zinc-400 mt-1 font-semibold leading-relaxed">
                        {notif.description}
                      </p>
                      <span className="text-[9px] text-zinc-400 mt-1.5 block font-bold">{notif.time}</span>
                    </div>
                  </div>

                  <div className="flex gap-1.5 ml-4 self-center">
                    <button
                      onClick={() => handleToggleRead(notif.id)}
                      className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-white flex items-center justify-center transition-colors border border-transparent"
                      title={notif.unread ? "Tandai Terbaca" : "Tandai Belum Terbaca"}
                    >
                      <Check className={`w-4 h-4 ${notif.unread ? "text-violet-500" : "text-zinc-400"}`} />
                    </button>
                    <button
                      onClick={() => handleDeleteNotification(notif.id)}
                      className="w-8 h-8 rounded-lg hover:bg-red-500/10 text-zinc-400 hover:text-red-500 flex items-center justify-center transition-colors border border-transparent"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
