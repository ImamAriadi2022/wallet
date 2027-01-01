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
        <span className="text-[11px] font-medium text-[var(--text-tertiary)] block leading-none">NexAI</span>
        <h2 className="text-[15px] font-semibold text-[var(--text-primary)] leading-tight mt-0.5 truncate tracking-tight">
          {getRouteTitle()}
        </h2>
      </div>

      {/* Right side system utility actions */}
      <div className="flex items-center gap-2">
        {/* Theme Switcher (Light / Dark / System) */}
        <button
          type="button"
          onClick={cycleTheme}
          className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border)] cursor-pointer focus-visible:outline-offset-0"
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
            className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors border border-[var(--border)] relative cursor-pointer focus-visible:outline-offset-0"
            aria-label="Notification Center"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[var(--danger)] text-white text-[10px] font-semibold px-1 min-w-[16px] h-4 flex items-center justify-center rounded-full border-2 border-[var(--surface)] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="bg-[var(--surface-elevated)] rounded-[14px] shadow-[var(--shadow-elevated)] absolute right-0 mt-2.5 w-80 border border-[var(--border)] p-4 z-50 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
                  <div>
                    <h4 className="text-[13px] font-semibold text-[var(--text-primary)]">Notifikasi ({unreadCount})</h4>
                    <p className="text-[11px] text-[var(--text-tertiary)]">Pembaruan terbaru</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[11px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" strokeWidth={1.75} />
                      <span>Tandai dibaca</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8 text-[var(--text-tertiary)] text-[12px]">
                      Tidak ada notifikasi aktif
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={cn(
                          "rounded-[10px] flex items-start justify-between gap-2 p-2.5 transition-colors border",
                          notif.unread
                            ? "bg-[var(--accent-subtle)]/60 border-[var(--border)]"
                            : "bg-transparent border-transparent hover:bg-[var(--surface-secondary)]"
                        )}
                      >
                        <div className="flex gap-2.5 items-start min-w-0">
                          <div className="w-7 h-7 rounded-[8px] bg-[var(--surface-secondary)] border border-[var(--border)] flex items-center justify-center shrink-0">
                            {getCategoryIcon(notif.category)}
                          </div>
                          <div className="min-w-0">
                            <span className={cn("text-[12px] font-medium leading-snug block", notif.unread ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]")}>
                              {notif.title}
                            </span>
                            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5 leading-snug">
                              {notif.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-0.5 shrink-0 self-center">
                          <button
                            onClick={() => toggleNotificationRead(notif.id)}
                            className="text-[var(--text-tertiary)] p-1 hover:bg-[var(--surface-secondary)] rounded-[6px] hover:text-[var(--accent)] transition-colors cursor-pointer"
                            title={notif.unread ? "Tandai Terbaca" : "Tandai Belum Terbaca"}
                          >
                            <Check className={`w-3.5 h-3.5 ${notif.unread ? "text-[var(--accent)]" : ""}`} strokeWidth={1.75} />
                          </button>
                          <button
                            onClick={() => deleteNotification(notif.id)}
                            className="text-[var(--text-tertiary)] p-1 hover:bg-[var(--danger)]/10 rounded-[6px] hover:text-[var(--danger)] transition-colors cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="border-t border-[var(--border)] pt-2.5 text-center">
                  <button 
                    onClick={() => {
                      setShowNotifMenu(false)
                      router.push("/activity")
                    }}
                    className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    Lihat riwayat aktivitas &rarr;
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Lock Screen */}
        <button
          onClick={lockScreen}
          className="w-9 h-9 rounded-[8px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] transition-colors cursor-pointer focus-visible:outline-offset-0"
          title="Kunci Layar OS"
          aria-label="Kunci Layar"
        >
          <Lock className="w-4 h-4" strokeWidth={1.75} />
        </button>

        {/* Admin Logout */}
        {isAdmin && (
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-9 h-9 rounded-[8px] bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 flex items-center justify-center text-[var(--danger)] border border-[var(--danger)]/25 transition-colors cursor-pointer focus-visible:outline-offset-0"
            title="Logout Admin"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}

        {/* User profile Initials icon */}
        <button
          onClick={() => router.push("/profile")}
          className="w-9 h-9 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold flex items-center justify-center transition-colors overflow-hidden cursor-pointer focus-visible:outline-offset-0"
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
