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
    <div className="relative pt-3.5 px-1.5 border-t border-[var(--border)] flex items-center justify-between mt-3" ref={menuRef}>
      <div onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2.5 p-1.5 -m-1.5 rounded-[10px] hover:bg-[var(--surface-secondary)] transition-colors select-none cursor-pointer group flex-1 min-w-0"
      >
        <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--primary-foreground)] flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0">
          {currentUser.avatar && (currentUser.avatar.startsWith("/") || currentUser.avatar.startsWith("http")) ? (
            <img src={currentUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            currentUser.avatar
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-[var(--text-primary)] leading-tight">
            {currentUser.name}
          </p>
          <p className="truncate text-[11px] text-[var(--text-tertiary)] capitalize mt-0.5 hidden">
            {currentUser.plan} Plan
          </p>
        </div>
      </div>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.14 }}
            className="absolute bottom-14 left-0 w-full p-1.5 z-55 space-y-0.5 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[12px] shadow-[var(--shadow-elevated)]"
          >
            <Link href="/profile" onClick={() => setShowMenu(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]">
              <Users className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={1.75} />
              <span>Lihat Profil</span>
            </Link>

            <button onClick={() => { setShowMenu(false); lockScreen() }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[8px] transition-colors text-left text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer">
              <Lock className="w-4 h-4 text-[var(--warning)]" strokeWidth={1.75} />
              <span>Kunci Sistem</span>
            </button>

            <div className="border-t border-[var(--border)] my-1" />

            <button onClick={() => { setShowMenu(false); logout() }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-[8px] text-[var(--danger)] transition-colors text-left hover:bg-[var(--danger)]/10 cursor-pointer">
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
              <span>Keluar</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
