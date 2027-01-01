"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Users, Building2, Activity as ActivityIcon, MessageSquareText } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobileCollaborationWorkspace() {
  const { activities } = useApp()
  const { setActiveCategory } = useCategory()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-24"
    >
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
        <div>
          <h1 className="text-lg font-black text-[var(--text-primary)]">Collaboration</h1>
          <p className="text-[10px] text-[var(--text-tertiary)]">Team & Workspace</p>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Workspace", icon: Building2, href: "/teams", color: "text-blue-400 bg-blue-500/10" },
            { label: "Members", icon: Users, href: "/teams", color: "text-violet-400 bg-violet-500/10" },
            { label: "Activity", icon: ActivityIcon, href: "/activity", color: "text-emerald-400 bg-emerald-500/10" },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn("flex flex-col items-center gap-2 rounded-xl p-3 border border-[var(--border)]", item.color)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="px-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
          Recent Activity
        </h3>
        <div className="space-y-2">
          {activities.slice(0, 5).map((act) => (
            <div key={act.id} className="flex items-center gap-3 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <MessageSquareText className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)]">{act.title}</p>
                <p className="text-[9px] text-[var(--text-tertiary)]">{act.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
