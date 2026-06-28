"use client"

import { motion } from "framer-motion"
import { ArrowLeft, Shield, Key, FileLock } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function TabletPrivacyWorkspace() {
  const { setActiveCategory } = useCategory()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      <div className="px-6 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-xl font-black text-white">Privacy</h1>
          <p className="text-xs text-zinc-500">Vault & Passwords</p>
        </div>
      </div>

      <div className="px-6 mb-6 flex gap-3">
        {[
          { label: "Vault", icon: Shield, href: "/pengaturan", color: "text-rose-400 bg-rose-500/10" },
          { label: "Passwords", icon: Key, href: "/pengaturan", color: "text-violet-400 bg-violet-500/10" },
          { label: "Secure Notes", icon: FileLock, href: "/projects", color: "text-emerald-400 bg-emerald-500/10" },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.label} href={item.href} className={cn("flex items-center gap-3 rounded-xl px-5 py-3 border border-zinc-800", item.color)}>
              <Icon className="w-5 h-5" />
              <span className="text-sm font-bold">{item.label}</span>
            </Link>
          )
        })}
      </div>

      <div className="px-6 grid grid-cols-2 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <Shield className="w-14 h-14 text-rose-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Secure Vault</h3>
          <p className="text-sm text-zinc-500">Your private data is protected with encryption</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <Key className="w-14 h-14 text-violet-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Password Manager</h3>
          <p className="text-sm text-zinc-500">Store and manage your credentials securely</p>
        </div>
      </div>
    </motion.div>
  )
}
