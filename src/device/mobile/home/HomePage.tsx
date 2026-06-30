"use client"

import { motion } from "framer-motion"
import { Clock, ArrowRight, Brain, Zap } from "lucide-react"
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
      <div className="px-4 pt-6 pb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative overflow-hidden rounded-2xl border p-4 bg-gradient-to-br ${greeting.color}`}
        >
          {/* Accent pulse dot */}
          <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-current animate-pulse" />

          <h1 className="text-base font-black text-white">
            {greeting.text}, <span className="text-zinc-200">{userName}</span>
          </h1>

          <p className="text-[10px] text-zinc-500 font-semibold mt-1">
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
        className="px-4 mb-4"
      >
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-950 text-white p-4 border border-zinc-800/80 shadow-md">
          <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -ml-10 -mb-10" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-violet-400 font-bold text-[9px] uppercase tracking-widest bg-violet-950/40 border border-violet-800/30 px-2 py-0.5 rounded-full w-fit">
                <span>NEXAI-OS v1.3</span>
              </div>
              <p className="text-[11px] text-zinc-300 leading-normal">
                Hari ini Anda memiliki{" "}
                <span className="text-violet-400 font-bold">
                  {activeTasks.length} tugas aktif
                </span>{" "}
                dan{" "}
                <span className="text-emerald-400 font-bold">
                  {highPriorityTasks.length} prioritas tinggi
                </span>
                .
              </p>
            </div>

            <div className="bg-zinc-900/60 backdrop-blur-md px-3 py-2 rounded-xl border border-zinc-800/60 shrink-0 text-center min-w-[70px]">
              <span className="text-xs font-black text-white tracking-wider tabular-nums">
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

      {/* Brain Aura / Electric Wave Visual */}
      <div className="flex items-center justify-center my-6 relative overflow-hidden h-64">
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
          className="absolute w-56 h-56 bg-violet-600/25 rounded-full blur-3xl"
        />

        {/* Outer electric ring */}
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute w-48 h-48 border-2 border-dashed border-violet-500/25 rounded-full"
        />

        {/* Brain Container */}
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.96 }}
          className="relative z-10 w-32 h-32 rounded-[2.5rem] bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl shadow-violet-500/20"
        >
          <Brain className="w-16 h-16 text-violet-400 drop-shadow-[0_0_15px_rgba(167,139,250,0.6)]" />

          {/* Spark 1 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [-35, -65, -35],
              y: [-25, -12, -25],
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: 0.2,
            }}
            className="absolute"
          >
            <Zap className="w-8 h-8 text-amber-400 fill-amber-400/45 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
          </motion.div>

          {/* Spark 2 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.3, 0.5],
              x: [35, 65, 35],
              y: [25, 12, 25],
            }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: 0.5,
            }}
            className="absolute"
          >
            <Zap className="w-7 h-7 text-cyan-400 fill-cyan-400/45 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
          </motion.div>

          {/* Spark 3 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [-12, 24, -12],
              y: [-35, -65, -35],
            }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              delay: 0,
            }}
            className="absolute"
          >
            <Zap className="w-8 h-8 text-violet-400 fill-violet-400/45 drop-shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
          </motion.div>

          {/* Spark 4 */}
          <motion.div
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
              x: [12, -24, 12],
              y: [35, 65, 35],
            }}
            transition={{
              duration: 1.3,
              repeat: Infinity,
              delay: 0.8,
            }}
            className="absolute"
          >
            <Zap className="w-7 h-7 text-emerald-400 fill-emerald-400/45 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          </motion.div>
        </motion.div>
      </div>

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
