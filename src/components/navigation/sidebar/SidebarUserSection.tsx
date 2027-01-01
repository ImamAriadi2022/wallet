"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { Users, Lock, LogOut } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

export default function SidebarUserSection() {
  const { currentUser, lockScreen, logout } = useApp()
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className={cn("relative pt-4 border-t flex items-center justify-between mt-2", "border-zinc-100 dark:border-zinc-900")} ref={menuRef}>
      <div onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 select-none cursor-pointer group flex-1 min-w-0"
      >
        <div className={cn("w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-bold text-xs text-white overflow-hidden", radius.full, shadows.sm)}>
          {currentUser.avatar && (currentUser.avatar.startsWith("/") || currentUser.avatar.startsWith("http")) ? (
            <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            currentUser.avatar
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
            {currentUser.name}
          </p>
          <p className="truncate text-[9px] text-zinc-500 dark:text-zinc-500 capitalize hidden">
            {currentUser.plan} Plan
          </p>
        </div>
      </div>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.15 }}
            className={cn("absolute bottom-14 left-0 w-full p-2.5 z-55 space-y-1", "bg-white dark:bg-zinc-900", "border border-zinc-200 dark:border-zinc-800", radius["2xl"], shadows.modal)}
          >
            <Link href="/profile" onClick={() => setShowMenu(false)}
              className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold transition-colors", radius.xl, "text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-950/60")}>
              <Users className={cn("w-3.5 h-3.5", colors.text.muted)} />
              <span>Lihat Profil</span>
            </Link>

            <button onClick={() => { setShowMenu(false); lockScreen() }}
              className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold transition-colors text-left", radius.xl, "text-zinc-650 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-955/60")}>
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Kunci Sistem</span>
            </button>

            <div className={cn("border-t my-1", "border-zinc-100 dark:border-zinc-850")} />

            <button onClick={() => { setShowMenu(false); logout() }}
              className={cn("w-full flex items-center gap-2 px-3 py-2 text-[11px] font-bold text-red-500 transition-colors text-left", radius.xl, "hover:bg-red-500/5")}>
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out (Keluar)</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
