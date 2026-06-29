"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Calendar, Timeline, Bell, Clock } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobileAgendaWorkspace() {
  const { activities } = useApp()
  const { setActiveCategory } = useCategory()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-lg font-black text-white">Agenda</h1>
          <p className="text-[10px] text-zinc-500">Calendar & Reminder</p>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Calendar", icon: Calendar, href: "/kalender", color: "text-amber-400 bg-amber-500/10" },
            { label: "Timeline", icon: Timeline, href: "/activity", color: "text-violet-400 bg-violet-500/10" },
            { label: "Reminder", icon: Bell, href: "/notifications", color: "text-rose-400 bg-rose-500/10" },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn("flex flex-col items-center gap-2 rounded-xl p-3 border border-zinc-800", item.color)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="px-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
          Today&apos;s Timeline
        </h3>
        <div className="space-y-3">
          {activities.slice(0, 4).map((act, idx) => (
            <div key={act.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5" />
                {idx < 3 && <div className="w-px flex-1 bg-zinc-800 mt-1" />}
              </div>
              <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2.5">
                <p className="text-xs font-semibold text-zinc-300">{act.title}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <Clock className="w-3 h-3 text-zinc-600" />
                  <span className="text-[9px] text-zinc-600">
                    {new Date(act.timestamp).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
