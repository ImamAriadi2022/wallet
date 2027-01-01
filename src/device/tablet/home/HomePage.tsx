"use client"

import { motion } from "framer-motion"
import { Clock, ArrowRight } from "lucide-react"
import { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import TabletCategoryGrid from "./CategoryGrid"

export default function TabletHomePage() {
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
      className="flex flex-col min-h-screen bg-[var(--background)] pb-24 max-w-4xl mx-auto"
    >
      {/* Greeting & Summary Header */}
      <div className="px-6 pt-8 pb-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[var(--text-tertiary)]">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <h1 className="text-[30px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight mt-0.5">
              {getGreeting()}, {userName}
            </h1>
          </div>
          <span className="text-[20px] font-semibold text-[var(--text-secondary)] tabular-nums shrink-0 pt-2">
            {currentTime || "--:--"}
          </span>
        </div>

        <div className="rounded-[14px] bg-[var(--surface)] border border-[var(--border)] p-5 shadow-[var(--shadow-card)] flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[12px] text-[var(--text-secondary)]">Ringkasan Hari Ini</span>
            <p className="text-[15px] font-medium text-[var(--text-primary)]">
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
        <div className="px-6 mb-6">
          <button
            onClick={() => setActiveCategory(lastCategory)}
            className="w-full flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-secondary)] rounded-[14px] px-5 py-4 transition-colors min-h-[44px] cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center">
                <Clock className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="text-left">
                <p className="text-[14px] font-medium text-[var(--text-primary)]">Lanjutkan Terakhir</p>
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
      <div className="px-6 mb-3">
        <h2 className="text-[12px] font-medium text-[var(--text-secondary)]">
          Kategori
        </h2>
      </div>

      <TabletCategoryGrid onSelectCategory={(id) => setActiveCategory(id as any)} />
    </motion.div>
  )
}
