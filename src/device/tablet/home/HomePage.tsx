"use client"

import { motion } from "framer-motion"
import { Clock, ArrowRight, Brain, Zap } from "lucide-react"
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
          second: "2-digit",
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  const activeTasks = (tasks || []).filter((t) => t && t.status !== "DONE")
  const highPriorityTasks = activeTasks.filter((t) => t.priority === "HIGH")

  const getGreetingConfig = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 11) {
      return { text: "Selamat Pagi", color: "from-amber-500/10 to-yellow-500/5 border-amber-500/20 text-amber-400" }
    } else if (hour >= 11 && hour < 15) {
      return { text: "Selamat Siang", color: "from-sky-500/10 to-cyan-500/5 border-sky-500/20 text-sky-400" }
    } else if (hour >= 15 && hour < 18) {
      return { text: "Selamat Sore", color: "from-orange-500/10 to-rose-500/5 border-orange-500/20 text-orange-400" }
    } else {
      return { text: "Selamat Malam", color: "from-indigo-500/10 to-violet-500/5 border-indigo-500/20 text-indigo-400" }
    }
  }

  const greeting = getGreetingConfig()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Greeting Container */}
      <div className="px-6 pt-6 pb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative overflow-hidden rounded-2xl border p-5 bg-gradient-to-br ${greeting.color}`}
        >
          {/* Accent pulse dot */}
          <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-current animate-pulse" />

          <h1 className="text-xl font-black text-white">
            {greeting.text}, <span className="text-zinc-200">{userName}</span>
          </h1>

          <p className="text-sm text-zinc-500 font-semibold mt-1">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </motion.div>
      </div>

      {/* Welcome Bar / Command Center Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="px-6 mb-6"
      >
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-950 text-white p-5 border border-zinc-800/80 shadow-md">
          <div className="absolute top-0 right-0 w-48 h-48 bg-violet-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl -ml-12 -mb-12" />

          <div className="relative z-10 flex items-center justify-between gap-6">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-widest bg-violet-950/40 border border-violet-800/30 px-3 py-1 rounded-full w-fit">
                <span>NEXAI-OS v1.3</span>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
                Hari ini adalah hari yang produktif. Anda memiliki{" "}
                <span className="text-violet-400 font-bold">
                  {activeTasks.length} tugas aktif
                </span>{" "}
                dan{" "}
                <span className="text-emerald-400 font-bold">
                  {highPriorityTasks.length} tugas prioritas tinggi
                </span>
                .
              </p>
            </div>

            <div className="bg-zinc-900/60 backdrop-blur-md px-4 py-3 rounded-2xl border border-zinc-800/60 shrink-0 text-center min-w-[90px]">
              <span className="text-sm font-black text-white tracking-widest tabular-nums">
                {currentTime || "00:00:00"}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Continue Working */}
      {lastCategory && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="px-6 mb-6"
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

      {/* Brain Aura / Electric Wave Visual */}
      <div className="flex items-center justify-center my-6 relative overflow-hidden h-72">
        {/* Glow effect */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.25, 0.5, 0.25],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-64 h-64 bg-violet-600/25 rounded-full blur-3xl"
        />

        {/* Outer electric ring */}
        <motion.div
          animate={{
            rotate: -360,
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute w-56 h-56 border-2 border-dashed border-violet-500/25 rounded-full"
        />

        {/* Brain Container */}
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.96 }}
          className="relative z-10 w-36 h-36 rounded-[2.75rem] bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl shadow-violet-500/20"
        >
          <Brain className="w-20 h-20 text-violet-400 drop-shadow-[0_0_15px_rgba(167,139,250,0.6)]" />

          {/* Spark 1 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [-40, -75, -40],
              y: [-28, -14, -28],
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: 0.2,
            }}
            className="absolute"
          >
            <Zap className="w-9 h-9 text-amber-400 fill-amber-400/45 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
          </motion.div>

          {/* Spark 2 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.3, 0.5],
              x: [40, 75, 40],
              y: [28, 14, 28],
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: 0.5,
            }}
            className="absolute"
          >
            <Zap className="w-8 h-8 text-cyan-400 fill-cyan-400/45 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
          </motion.div>

          {/* Spark 3 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [-14, 28, -14],
              y: [-40, -75, -40],
            }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: 0,
            }}
            className="absolute"
          >
            <Zap className="w-9 h-9 text-violet-400 fill-violet-400/45 drop-shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
          </motion.div>

          {/* Spark 4 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [14, -28, 14],
              y: [40, 75, 40],
            }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              delay: 0.8,
            }}
            className="absolute"
          >
            <Zap className="w-8 h-8 text-emerald-400 fill-emerald-400/45 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          </motion.div>
        </motion.div>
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
