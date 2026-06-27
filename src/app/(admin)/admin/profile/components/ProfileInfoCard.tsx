"use client"

import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface ProfileInfoCardProps {
  currentUser: { name: string; username: string; avatar: string; plan: string }
  showSettings: boolean
  setShowSettings: (v: boolean) => void
}

export default function ProfileInfoCard({ currentUser, showSettings, setShowSettings }: ProfileInfoCardProps) {
  return (
    <div className={cn("p-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className={cn("w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-extrabold text-lg shrink-0", colors.text.inverse, radius.dialog, shadows.md)}>
          {currentUser.avatar}
        </div>
        <div className="flex-1">
          <h3 className={cn("text-lg font-black", colors.text.inverse)}>{currentUser.name}</h3>
          <p className={cn("text-xs mt-0.5", colors.text.muted)}>@{currentUser.username}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={cn("px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider", radius.badge)}>
              {currentUser.plan}
            </span>
            <span className={cn("px-2.5 py-0.5 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-wider", radius.badge)}>
              Administrator
            </span>
          </div>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={cn(
            "px-4 py-2 text-xs font-bold transition-all outline-none",
            radius.button,
            showSettings
              ? cn("bg-zinc-800", colors.text.secondary)
              : cn("bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20")
          )}
        >
          {showSettings ? "Tutup Pengaturan" : "Account Settings"}
        </button>
      </div>
    </div>
  )
}
