"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bell, Check, Trash2, ListTodo, Target, Users, AlertTriangle, Brain } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"

export default function NotificationsView() {
  const { notifications, markAllNotificationsAsRead, toggleNotificationRead, deleteNotification, loadNotifications } = useApp()
  const [activeCategory, setActiveCategory] = useState<"ALL" | "TASK" | "GOAL" | "TEAM" | "FINANCE" | "AI">("ALL")

  const handleMarkAllRead = async () => {
    await markAllNotificationsAsRead()
  }

  const handleToggleRead = async (id: string) => {
    await toggleNotificationRead(id)
  }

  const handleDeleteNotification = async (id: string) => {
    await deleteNotification(id)
  }

  const handleAcceptInvite = async (notifId: string, metadataStr: string) => {
    try {
      const meta = JSON.parse(metadataStr)
      if (!meta.teamId || !meta.role) return
      
      const res = await apiClient.post<any>('/api/teams/join', {
        teamId: meta.teamId,
        role: meta.role,
        notificationId: notifId
      })
      if (res.success) {
        alert(res.message || "Berhasil bergabung ke tim!")
        await loadNotifications()
        window.location.reload()
      } else {
        alert(res.message || "Gagal bergabung ke tim.")
      }
    } catch (e) {
      console.error("Failed to parse metadata or join team:", e)
    }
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
                      {notif.category === "TEAM" && notif.metadata && (
                        <div className="flex gap-2.5 mt-3">
                          <button
                            onClick={() => handleAcceptInvite(notif.id, notif.metadata!)}
                            className="bg-violet-600 hover:bg-violet-750 text-white rounded-xl px-3 py-1.5 text-[10px] font-bold transition-all shadow-sm"
                          >
                            Terima
                          </button>
                          <button
                            onClick={() => handleDeleteNotification(notif.id)}
                            className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 rounded-xl px-3 py-1.5 text-[10px] font-bold transition-all border border-zinc-250 dark:border-zinc-800"
                          >
                            Tolak
                          </button>
                        </div>
                      )}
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
