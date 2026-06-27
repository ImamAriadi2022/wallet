"use client"

import { Shield, Clock, Smartphone, MapPin, Key, Check } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface LoginEntry {
  timestamp: string
  device: string
  location: string
}

interface ProfileSecurityOverviewProps {
  lastLogin: LoginEntry
}

export default function ProfileSecurityOverview({ lastLogin }: ProfileSecurityOverviewProps) {
  return (
    <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
      <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
        <Shield className={cn("w-4 h-4", colors.success.text)} />
        Security Overview
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <div className={cn("flex items-center gap-2", colors.text.secondary)}>
            <Clock className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Last Login</span>
          </div>
          <p className={cn("text-xs font-bold", colors.text.inverse)}>
            {new Date(lastLogin.timestamp).toLocaleDateString("id-ID", {
              year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
            })}
          </p>
          <p className={cn("text-[10px] font-semibold", colors.text.muted)}>
            {lastLogin.location} — {lastLogin.device}
          </p>
        </div>

        <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <div className={cn("flex items-center gap-2", colors.text.secondary)}>
            <Smartphone className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Login Devices</span>
          </div>
          <div className="space-y-2">
            <p className={cn("text-xs font-bold", colors.text.inverse)}>Chrome pada Windows</p>
            <p className={cn("text-[10px] font-semibold", colors.text.muted)}>192.168.1.1 — Jakarta, Indonesia</p>
            <span className={cn("inline-block px-2 py-0.5 text-[8px] font-black uppercase bg-emerald-500/10", colors.success.text, radius.badge)}>
              Perangkat Saat Ini
            </span>
          </div>
        </div>

        <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <div className={cn("flex items-center gap-2", colors.text.secondary)}>
            <MapPin className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Recent Activity</span>
          </div>
          <div className="space-y-1.5">
            {["Login dari Chrome • Jakarta", "Ubah pengaturan produk", "Akses audit log", "Lihat dashboard admin"].map((act, i) => (
              <div key={i} className="flex items-center gap-2 text-[10px]">
                <div className={cn("w-1 h-1", radius.full, colors.success.bg)} />
                <span className={cn("font-semibold", "text-zinc-300")}>{act}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={cn("p-4 space-y-3", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
          <div className={cn("flex items-center gap-2", colors.text.secondary)}>
            <Key className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Password</span>
          </div>
          <p className={cn("text-xs font-bold", colors.text.inverse)}>Terakhir diubah:</p>
          <p className={cn("text-[10px] font-semibold", colors.text.muted)}>15 Januari 2025</p>
          <div className={cn("flex items-center gap-1 text-[10px] font-bold", colors.success.text)}>
            <Check className="w-3 h-3" />
            <span>Kata sandi aman</span>
          </div>
        </div>
      </div>
    </div>
  )
}
