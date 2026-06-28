"use client"

import { motion } from "framer-motion"
import { Search, Clock, ArrowRight } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import TabletCategoryGrid from "./CategoryGrid"

export default function TabletHomePage() {
  const { currentUser, activities } = useApp()
  const { setActiveCategory, lastCategory } = useCategory()

  const userName = currentUser?.name || "User"
  const recentActivities = activities.slice(0, 4)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Greeting + Search Row */}
      <div className="px-6 pt-6 pb-6 flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-black text-white"
          >
            Hi, {userName}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-sm text-zinc-500 mt-1"
          >
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3 w-72"
        >
          <Search className="w-4 h-4 text-zinc-500" />
          <span className="text-sm text-zinc-500 font-medium">Quick Search...</span>
        </motion.div>
      </div>

      {/* Continue Working + Recent Activity Row */}
      <div className="px-6 mb-6 flex gap-6">
        {lastCategory && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1"
          >
            <button
              onClick={() => setActiveCategory(lastCategory)}
              className="w-full flex items-center justify-between bg-violet-500/10 border border-violet-800/30 rounded-2xl px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-violet-400" />
                <div className="text-left">
                  <p className="text-sm font-bold text-violet-400">Continue Working</p>
                  <p className="text-xs text-zinc-500">
                    Back to {lastCategory.charAt(0).toUpperCase() + lastCategory.slice(1)}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-violet-400" />
            </button>
          </motion.div>
        )}

        {recentActivities.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className={lastCategory ? "flex-1" : "w-full"}
          >
            <h2 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
              Recent Activity
            </h2>
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex-shrink-0 w-48 bg-zinc-900/50 rounded-xl p-3 border border-zinc-800/50"
                >
                  <p className="text-[11px] font-semibold text-zinc-300 truncate">{act.title}</p>
                  <p className="text-[9px] text-zinc-600 mt-1 truncate">{act.description}</p>
                  <span className="text-[8px] text-zinc-600 mt-1 block">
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
      </div>

      {/* Categories */}
      <div className="px-6 mb-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-600">
          Applications
        </h2>
      </div>

      <TabletCategoryGrid onSelectCategory={(id) => setActiveCategory(id as any)} />
    </motion.div>
  )
}
