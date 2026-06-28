"use client"

import { motion } from "framer-motion"
import { Search, Clock, ArrowRight } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import CategoryGrid from "./CategoryGrid"
import { cn } from "@/design-system/shared/utilities/cn"

export default function MobileHomePage() {
  const { currentUser, activities } = useApp()
  const { setActiveCategory, lastCategory } = useCategory()

  const userName = currentUser?.name || "User"
  const recentActivities = activities.slice(0, 3)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Greeting */}
      <div className="px-4 pt-6 pb-4">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-black text-white"
        >
          Hi, {userName}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-xs text-zinc-500 mt-1"
        >
          {new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </motion.p>
      </div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="px-4 mb-4"
      >
        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3">
          <Search className="w-4 h-4 text-zinc-500" />
          <span className="text-sm text-zinc-500 font-medium">Quick Search...</span>
        </div>
      </motion.div>

      {/* Continue Working */}
      {lastCategory && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="px-4 mb-4"
        >
          <button
            onClick={() => setActiveCategory(lastCategory)}
            className="w-full flex items-center justify-between bg-violet-500/10 border border-violet-800/30 rounded-2xl px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-violet-400" />
              <div className="text-left">
                <p className="text-xs font-bold text-violet-400">Continue Working</p>
                <p className="text-[10px] text-zinc-500">Back to {lastCategory.charAt(0).toUpperCase() + lastCategory.slice(1)}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-violet-400" />
          </button>
        </motion.div>
      )}

      {/* Recent Activity */}
      {recentActivities.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="px-4 mb-4"
        >
          <h2 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
            Recent Activity
          </h2>
          <div className="space-y-2">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-center gap-3 bg-zinc-900/50 rounded-xl px-3 py-2.5 border border-zinc-800/50"
              >
                <div className="w-6 h-6 rounded-lg bg-zinc-800 flex items-center justify-center">
                  <Clock className="w-3 h-3 text-zinc-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-zinc-300 truncate">
                    {act.title}
                  </p>
                  <p className="text-[9px] text-zinc-600 truncate">{act.description}</p>
                </div>
                <span className="text-[8px] text-zinc-600 whitespace-nowrap">
                  {new Date(act.timestamp).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Categories */}
      <div className="px-4 mb-3">
        <h2 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
          Applications
        </h2>
      </div>

      <CategoryGrid onSelectCategory={(id) => setActiveCategory(id as any)} />
    </motion.div>
  )
}
