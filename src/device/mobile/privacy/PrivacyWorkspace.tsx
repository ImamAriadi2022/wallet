"use client"

import { motion } from "framer-motion"
import { ArrowLeft, Shield, Key, FileLock } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobilePrivacyWorkspace() {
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
          <h1 className="text-lg font-black text-[var(--text-primary)]">Privacy</h1>
          <p className="text-[10px] text-[var(--text-tertiary)]">Vault & Passwords</p>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Vault", icon: Shield, href: "/pengaturan", color: "text-rose-400 bg-rose-500/10" },
            { label: "Passwords", icon: Key, href: "/pengaturan", color: "text-violet-400 bg-violet-500/10" },
            { label: "Secure Notes", icon: FileLock, href: "/projects", color: "text-emerald-400 bg-emerald-500/10" },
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
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center">
          <Shield className="w-10 h-10 text-rose-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">Secure Vault</h3>
          <p className="text-[10px] text-[var(--text-tertiary)]">Your private data is protected with encryption</p>
        </div>
      </div>
    </motion.div>
  )
}
