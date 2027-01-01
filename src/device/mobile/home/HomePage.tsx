"use client"

import { motion } from "framer-motion"
import { Clock, ArrowRight } from "lucide-react"
import { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import CategoryGrid from "./CategoryGrid"

export default function MobileHomePage() {
  const { currentUser, tasks } = useApp()
  const { setActiveCategory, lastCategory } = useCategory()
  const [currentTime, setCurrentTime] = useState("")

  const userName = currentUser?.name || "User"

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

  const activeTasks = (tasks || []).filter((t) => t && t.status !== "DONE")
  const highPriorityTasks = activeTasks.filter((t) => t.priority === "HIGH")

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) return "Selamat Pagi"
    if (hour >= 11 && hour < 15) return "Selamat Siang"
    if (hour >= 15 && hour < 18) return "Selamat Sore"
    return "Selamat Malam"
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-24"
    >
      {/* Greeting & Summary Header */}
      <div className="px-4 pt-6 pb-4 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[var(--text-tertiary)]">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight mt-0.5 truncate">
              {getGreeting()}, {userName}
            </h1>
          </div>
          <span className="text-[15px] font-semibold text-[var(--text-secondary)] tabular-nums shrink-0 pt-1">
            {currentTime || "--:--"}
          </span>
        </div>

        {/* Summary Card */}
        <div className="rounded-[14px] bg-[var(--surface)] border border-[var(--border)] p-4 shadow-[var(--shadow-card)] flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-[12px] text-[var(--text-secondary)]">Ringkasan Hari Ini</span>
            <p className="text-[14px] font-medium text-[var(--text-primary)]">
              <span className="tabular-nums font-semibold">{activeTasks.length}</span> tugas aktif
              {highPriorityTasks.length > 0 && (
                <>
                  {" · "}
                  <span className="text-[var(--warning)] tabular-nums font-semibold">
                    {highPriorityTasks.length} prioritas tinggi
                  </span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Continue Working */}
      {lastCategory && (
        <div className="px-4 mb-5">
          <button
            onClick={() => setActiveCategory(lastCategory)}
            className="w-full flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-secondary)] rounded-[14px] px-4 py-3.5 transition-colors min-h-[44px] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-[8px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center">
                <Clock className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="text-left">
                <p className="text-[13px] font-medium text-[var(--text-primary)]">Lanjutkan Terakhir</p>
                <p className="text-[12px] text-[var(--text-secondary)]">
                  {lastCategory.charAt(0).toUpperCase() + lastCategory.slice(1)}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Categories */}
      <div className="px-4 mb-2.5">
        <h2 className="text-[12px] font-medium text-[var(--text-secondary)]">
          Kategori
        </h2>
      </div>

      <CategoryGrid onSelectCategory={(id) => setActiveCategory(id as any)} />
    </motion.div>
  )
}
