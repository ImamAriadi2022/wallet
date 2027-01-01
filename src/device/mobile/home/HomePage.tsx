"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  Clock, ArrowRight, Eye, EyeOff, Sun, Moon, Monitor,
  Wallet, ListTodo, BarChart3, Settings, CheckCircle2,
  Circle, TrendingUp, TrendingDown,
} from "lucide-react"
import { useState, useEffect, useMemo } from "react"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import { useTheme } from "@/context/ThemeContext"
import { formatCurrency } from "@/lib/formatter"
import CategoryGrid from "./CategoryGrid"

export default function MobileHomePage() {
  const { currentUser, tasks, accounts, transactions } = useApp()
  const { setActiveCategory, lastCategory } = useCategory()
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [currentTime, setCurrentTime] = useState("")
  const [hideBalance, setHideBalance] = useState(false)

  const userName = currentUser?.name || "Pengguna"

  useEffect(() => {
    try {
      setHideBalance(window.localStorage.getItem("nexai-hide-balance") === "true")
    } catch {
      // ignore
    }
  }, [])

  const toggleHideBalance = () => {
    setHideBalance((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem("nexai-hide-balance", String(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const cycleTheme = () => {
    const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system"
    setTheme(next)
  }

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  const activeTasks = useMemo(
    () => (tasks || []).filter((t) => t && t.status !== "DONE"),
    [tasks]
  )
  const highPriorityTasks = useMemo(
    () => activeTasks.filter((t) => t.priority === "HIGH"),
    [activeTasks]
  )
  const previewTasks = useMemo(() => activeTasks.slice(0, 3), [activeTasks])

  const netWorth = useMemo(
    () => (accounts || []).reduce((sum, a) => sum + (typeof a?.balance === "number" ? a.balance : 0), 0),
    [accounts]
  )

  const { monthlyIncome, monthlyExpense } = useMemo(() => {
    const now = new Date()
    const curYear = now.getFullYear()
    const curMonth = now.getMonth() + 1
    let income = 0
    let expense = 0

    for (const t of transactions || []) {
      if (!t?.transactionDate) continue
      const [y, m] = t.transactionDate.split("-").map(Number)
      if (y === curYear && m === curMonth) {
        if (t.type === "INCOME") income += t.amount
        else if (t.type === "EXPENSE") expense += t.amount
      }
    }
    return { monthlyIncome: income, monthlyExpense: expense }
  }, [transactions])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) return "Selamat Pagi"
    if (hour >= 11 && hour < 15) return "Selamat Siang"
    if (hour >= 15 && hour < 18) return "Selamat Sore"
    return "Selamat Malam"
  }

  const hasAvatarUrl =
    Boolean(currentUser?.avatar) &&
    (currentUser.avatar.startsWith("/") || currentUser.avatar.startsWith("http"))

  const lastCategoryLabel =
    lastCategory === "finance"
      ? "Finance"
      : lastCategory === "productivity"
        ? "Aktivitas"
        : lastCategory === "settings"
          ? "Pengaturan"
          : lastCategory
            ? lastCategory.charAt(0).toUpperCase() + lastCategory.slice(1)
            : ""

  const mask = (value: number) => (hideBalance ? "Rp •••••••" : formatCurrency(value))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="flex flex-col min-h-screen bg-[var(--background)] text-[var(--text-primary)] pb-12"
    >
      {/* Top Personal Welcome Header */}
      <div className="px-4 pt-6 pb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/pengaturan"
            className="w-11 h-11 rounded-full bg-[var(--accent)] text-[var(--primary-foreground)] flex items-center justify-center font-semibold text-[15px] overflow-hidden shrink-0 border border-[var(--border)]"
            aria-label="Profil dan Pengaturan"
          >
            {hasAvatarUrl ? (
              <img src={currentUser.avatar} alt={userName} className="w-full h-full object-cover" />
            ) : (
              currentUser?.avatar || userName.charAt(0).toUpperCase()
            )}
          </Link>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[var(--text-tertiary)] flex items-center gap-1.5">
              <span>
                {new Date().toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </span>
              {currentTime && (
                <>
                  <span>·</span>
                  <span className="tabular-nums">{currentTime}</span>
                </>
              )}
            </p>
            <h1 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)] leading-snug mt-0.5 break-words">
              {getGreeting()}, {userName}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={cycleTheme}
          className="w-9 h-9 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
          title={`Tema: ${theme === "system" ? `System (${resolvedTheme})` : theme}`}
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
      </div>

      {/* Hero Overview Card (Flat, high-contrast, hide/show balance) */}
      <div className="px-4 mb-5">
        <div className="rounded-[16px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden">
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                Kekayaan Bersih
              </span>
              <button
                type="button"
                onClick={toggleHideBalance}
                className="w-8 h-8 rounded-[8px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] transition-colors cursor-pointer"
                aria-label={hideBalance ? "Tampilkan saldo" : "Sembunyikan saldo"}
              >
                {hideBalance ? (
                  <Eye className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>

            <p className="text-[30px] font-semibold tracking-tight text-[var(--text-primary)] tabular-nums mt-1 leading-tight">
              {mask(netWorth)}
            </p>

            <div className="grid grid-cols-2 gap-4 mt-4 pt-3.5 border-t border-[var(--border)]">
              <div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-tertiary)]">
                  <TrendingUp className="w-3.5 h-3.5 text-[var(--success)]" strokeWidth={1.75} />
                  <span>Pemasukan</span>
                </div>
                <p className="text-[13px] font-semibold text-[var(--success)] tabular-nums mt-0.5 truncate">
                  {mask(monthlyIncome)}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--text-tertiary)]">
                  <TrendingDown className="w-3.5 h-3.5 text-[var(--danger)]" strokeWidth={1.75} />
                  <span>Pengeluaran</span>
                </div>
                <p className="text-[13px] font-semibold text-[var(--danger)] tabular-nums mt-0.5 truncate">
                  {mask(monthlyExpense)}
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 bg-[var(--surface-secondary)]/60 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[12px]">
            <span className="text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">{activeTasks.length}</span> tugas aktif
              {highPriorityTasks.length > 0 && (
                <>
                  {" · "}
                  <span className="font-semibold text-[var(--warning)] tabular-nums">
                    {highPriorityTasks.length} prioritas tinggi
                  </span>
                </>
              )}
            </span>
            <Link href="/tasks" className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap">
              Lihat
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Keuangan", href: "/finance", icon: Wallet },
            { label: "Tugas", href: "/tasks", icon: ListTodo },
            { label: "Statistik", href: "/statistik", icon: BarChart3 },
            { label: "Setelan", href: "/pengaturan", icon: Settings },
          ].map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex flex-col items-center justify-center gap-1.5 py-3 px-1 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-secondary)] transition-colors min-h-[72px]"
              >
                <div className="w-8 h-8 rounded-[8px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <span className="text-[11px] font-medium text-[var(--text-primary)] whitespace-nowrap">
                  {action.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Continue Working */}
      {lastCategory && (
        <div className="px-4 mb-6">
          <button
            onClick={() => setActiveCategory(lastCategory)}
            className="w-full flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-secondary)] rounded-[14px] px-4 py-3.5 transition-colors min-h-[44px] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="text-left">
                <p className="text-[13px] font-medium text-[var(--text-primary)]">Lanjutkan Terakhir</p>
                <p className="text-[12px] text-[var(--text-secondary)]">{lastCategoryLabel}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Categories */}
      <div className="px-4 mb-2.5 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
          Workspace
        </h2>
      </div>

      <CategoryGrid onSelectCategory={(id) => setActiveCategory(id as any)} />

      {/* Upcoming Tasks Preview */}
      <div className="px-4 mt-2">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
            Fokus Hari Ini
          </h2>
          <Link href="/tasks" className="text-[12px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]">
            Kelola
          </Link>
        </div>

        <div className="rounded-[14px] bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden">
          {previewTasks.length > 0 ? (
            <div className="divide-y divide-[var(--border)]">
              {previewTasks.map((task) => (
                <Link
                  key={task.id}
                  href="/tasks"
                  className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--surface-secondary)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Circle className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {task.title}
                      </p>
                      {task.dueDate && (
                        <p className="text-[11px] text-[var(--text-tertiary)] tabular-nums mt-0.5">
                          {task.dueDate}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      task.priority === "HIGH"
                        ? "bg-[var(--danger)]"
                        : task.priority === "MEDIUM"
                          ? "bg-[var(--warning)]"
                          : "bg-[var(--separator)]"
                    }`}
                  />
                </Link>
              ))}
            </div>
          ) : (
            <div className="px-4 py-7 text-center">
              <CheckCircle2 className="w-6 h-6 text-[var(--text-tertiary)] mx-auto mb-1.5" strokeWidth={1.5} />
              <p className="text-[13px] font-medium text-[var(--text-secondary)]">Hari yang tenang</p>
              <p className="text-[12px] text-[var(--text-tertiary)] mt-0.5">Belum ada tugas mendesak saat ini.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
