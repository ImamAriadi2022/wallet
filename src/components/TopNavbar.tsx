"use client"

import React, { useState, useRef, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Bell, Lock, Check, Trash2, 
  ListTodo, Target, Users, AlertTriangle,
  LogOut, Sun, Moon, Monitor
} from "lucide-react"
import { useTheme } from "@/context/ThemeContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

export default function TopNavbar() {
  const { 
    currentUser, lockScreen, notifications, unreadCount, 
    markAllNotificationsAsRead, toggleNotificationRead, deleteNotification, logout
  } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const { theme, resolvedTheme, setTheme } = useTheme()

  const cycleTheme = () => {
    const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system"
    setTheme(next)
  }

  const [showNotifMenu, setShowNotifMenu] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isAdmin = currentUser.username === "admin"

  // Click outside listener for notifications menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowNotifMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Resolve breadcrumbs/title based on route
  const getRouteTitle = () => {
    switch (pathname) {
      case "/workspace":
      case "/":
        return "Command Center"
      case "/tasks":
        return "Workspace / Tugas"
      case "/projects":
        return "Workspace / Proyek"

      case "/wishlist":
        return "Workspace / Wishlist"
      case "/finance":
        return "Modul Finansial / Ringkasan"
      case "/pemasukan":
        return "Modul Finansial / Pemasukan"
      case "/pengeluaran":
        return "Modul Finansial / Pengeluaran"
      case "/cash-fisik":
        return "Modul Finansial / Cash Fisik"
      case "/saldo-digital":
        return "Modul Finansial / Saldo Digital"
      case "/tabungan":
        return "Modul Finansial / Tabungan"
      case "/investasi":
        return "Modul Finansial / Investasi"
      case "/investasi/crypto":
        return "Modul Finansial / Investasi Crypto"
      case "/investasi/saham-us":
        return "Modul Finansial / Investasi Saham US"
      case "/investasi/emas":
        return "Modul Finansial / Investasi Emas"
      case "/travel":
        return "Workspace / Rencana Travel"
      case "/kondangan":
        return "Modul Finansial / Amplop Kondangan"

      case "/statistik":
        return "Analisis / Statistik"
      case "/laporan":
        return "Analisis / Laporan"
      case "/pengaturan":
        return "System Settings"
      case "/profile":
        return "User Profile"
      case "/admin":
        return "Admin Console Control"
      case "/feedback":
        return "Feedback & Saran"
      case "/testimoni":
        return "Berikan Testimoni"
      case "/testimonials":
        return "Testimonial Wall"
      case "/campaigns":
        return "Participation Center"
      case "/trust":
        return "Trust Center"
      default:
        if (pathname?.startsWith("/teams/")) {
          return "Tim Workspace / Detail"
        } else if (pathname === "/teams") {
          return "Tim Workspace / Kolaborasi"
        }
        return "Workspace"
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "TASK":
        return <ListTodo className="w-3.5 h-3.5 text-violet-500" />
      case "GOAL":
        return <Target className="w-3.5 h-3.5 text-emerald-500" />
      case "TEAM":
        return <Users className="w-3.5 h-3.5 text-blue-500" />
      case "FINANCE":
        return <AlertTriangle className="w-3.5 h-3.5 text-[var(--warning)]" strokeWidth={1.75} />
      default:
        return <Bell className={cn("w-3.5 h-3.5", colors.text.secondary)} strokeWidth={1.75} />
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)] px-6 py-3 flex items-center justify-between transition-colors duration-150">
      
      {/* Route Title Breadcrumbs */}
      <div className="min-w-0">
        <span className="text-[11px] font-medium text-[var(--text-tertiary)] tracking-wide block leading-none">NexAI OS</span>
        <h2 className="text-[15px] font-semibold text-[var(--text-primary)] leading-tight mt-0.5 truncate">
          {getRouteTitle()}
        </h2>
      </div>

      {/* Right side system utility actions */}
      <div className="flex items-center gap-2">
        {/* Theme Switcher (Light / Dark / System) */}
        <button
          type="button"
          onClick={cycleTheme}
          className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border)] cursor-pointer"
          title={`Tema: ${theme === "system" ? `System (${resolvedTheme})` : theme} — klik untuk ganti`}
          aria-label="Ganti Tema"
        >
          {theme === "system" ? (
            <Monitor className="w-4 h-4" strokeWidth={1.75} />
          ) : resolvedTheme === "dark" ? (
            <Moon className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Sun className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>

        {/* BELL NOTIFICATION CENTER DROPDOWN */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border)] relative cursor-pointer"
            aria-label="Notification Center"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[var(--danger)] text-white text-[10px] font-semibold px-1.5 min-w-[16px] h-4 flex items-center justify-center rounded-full border-2 border-[var(--surface)] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifMenu && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className={cn(colors.surface.DEFAULT, radius.card, shadows.modal, "absolute right-0 mt-3 w-80 border border-zinc-200 dark:border-zinc-800 p-4 z-50 space-y-3")}
              >
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
                  <div>
                    <h4 className={cn(typography.body.small, colors.text.primary, "font-black")}>Notifikasi ({unreadCount} baru)</h4>
                    <p className={cn(colors.text.muted, "text-[9px]")}>Pusat pembaruan sistem OS</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[9px] font-bold text-violet-600 dark:text-violet-400 hover:text-violet-500 flex items-center gap-0.5"
                    >
                      <Check className="w-3 h-3" />
                      <span>Terbaca Semua</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8 text-zinc-450 text-[10px] font-bold">
                      Tidak ada notifikasi aktif
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(radius.xl, "flex items-start justify-between gap-2 p-2 transition-all border", 
                          notif.unread
                            ? "bg-violet-50/20 dark:bg-violet-950/5 border-violet-100/40 dark:border-violet-900/10"
                            : "bg-zinc-50/40 dark:bg-zinc-950/20 border-transparent"
                        )}
                      >
                        <div className="flex gap-2 items-start">
                          <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-850 flex items-center justify-center shrink-0 border border-zinc-200/20">
                            {getCategoryIcon(notif.category)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1">
                              <span className={cn("text-[10px] font-bold leading-snug", notif.unread ? colors.text.primary : colors.text.secondary)}>
                                {notif.title}
                              </span>
                            </div>
                            <p className="text-[9px] text-zinc-450 dark:text-zinc-400 mt-0.5 leading-relaxed font-semibold">
                              {notif.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-1 shrink-0 self-center">
                          <button
                            onClick={() => toggleNotificationRead(notif.id)}
                            className={cn(colors.text.muted, "p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded hover:text-violet-500 transition-colors")}
                            title={notif.unread ? "Tandai Terbaca" : "Tandai Belum Terbaca"}
                          >
                            <Check className={`w-3.5 h-3.5 ${notif.unread ? "text-violet-500" : ""}`} />
                          </button>
                          <button
                            onClick={() => deleteNotification(notif.id)}
                            className={cn(colors.text.muted, "p-1 hover:bg-red-500/5 rounded hover:text-red-500 transition-colors")}
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-850 pt-2.5 text-center">
                  <button 
                    onClick={() => {
                      setShowNotifMenu(false)
                      router.push("/activity")
                    }}
                    className={cn(colors.text.muted, "text-[9px] font-black uppercase tracking-wider hover:text-zinc-850 dark:hover:text-white transition-colors")}
                  >
                    Buka Riwayat Audit Log &rarr;
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Lock Screen */}
        <button
          onClick={lockScreen}
          className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] transition-colors cursor-pointer"
          title="Kunci Layar OS"
          aria-label="Kunci Layar"
        >
          <Lock className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {/* Admin Logout */}
        {isAdmin && (
          <button
            onClick={() => setShowLogoutModal(true)}
            className={cn(radius.xl, "w-8.5 h-8.5 bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-400 border border-red-500/20 outline-none focus:ring-2 focus:ring-red-500/40")}
            title="Logout Admin"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        )}

        {/* User profile Initials icon */}
        <button
          onClick={() => router.push("/profile")}
          className={cn(radius.xl, typography.body.small, shadows.sm, "w-8.5 h-8.5 bg-gradient-to-br from-violet-600 to-indigo-650 text-white font-extrabold flex items-center justify-center border border-white/10 outline-none focus:ring-2 focus:ring-violet-500/40 overflow-hidden")}
          title="Menu Profil Saya"
        >
          {currentUser.avatar && (currentUser.avatar.startsWith("/") || currentUser.avatar.startsWith("http")) ? (
            <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            currentUser.avatar
          )}
        </button>

      </div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(colors.surface.DEFAULT, radius["3xl"], shadows.modal, "w-full max-w-sm border border-zinc-200 dark:border-zinc-800 p-6 space-y-6")}
            >
              <div className="text-center space-y-3">
                <div className={cn(radius.card, "w-12 h-12 bg-red-500/10 text-red-400 flex items-center justify-center mx-auto")}>
                  <LogOut className="w-6 h-6" />
                </div>
                <h3 className={cn(typography.body.medium, colors.text.primary, "font-black")}>Konfirmasi Logout</h3>
                <p className={cn(typography.body.small, colors.text.secondary)}>
                  Apakah Anda yakin ingin keluar? Anda akan diarahkan ke halaman login.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className={cn(radius.xl, typography.body.small, "flex-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 py-3 font-bold transition-all")}
                >
                  Batal
                </button>
                <button
                  onClick={() => { setShowLogoutModal(false); logout() }} 
                  className={cn(colors.danger.bg, radius.xl, typography.body.small, "flex-1 hover:bg-red-500 text-white py-3 font-bold transition-all")}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  )
}
