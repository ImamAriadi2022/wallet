"use client"
import React from "react"
import { ToggleLeft, ToggleRight } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

export default function AdminSystemHealth() {
  const { productConfig, saveProductConfig } = useApp()

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Product Configuration"
        description="Mengonfigurasi parameters dan mode operasional global platform NEXAI OS."
      />

      <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider", colors.text.inverse)}>System Toggles</h3>

        <div className="divide-y divide-zinc-800">
          {[
            { key: "maintenanceMode" as const, name: "System Maintenance Mode", desc: "Membatasi akses area kerja pengguna (user workspace) untuk rilis pemeliharaan." },
            { key: "registrationEnabled" as const, name: "Allow New User Registration", desc: "Membuka atau menutup gerbang pendaftaran akun baru platform." },
            { key: "billingEnabled" as const, name: "Enable Monetization Billing System", desc: "Mengaktifkan menu pemilihan paket berbayar dan gate checkout." },
            { key: "publicSharingEnabled" as const, name: "Allow Public Content Sharing", desc: "Mengaktifkan pemicu share link publik untuk goals/trips." },
            { key: "teamsEnabled" as const, name: "Enable Teams Workspaces", desc: "Mengizinkan kolaborasi dan workspace tim." },
            { key: "travelEnabled" as const, name: "Enable Travel Planning Module", desc: "Mengaktifkan fitur modul perjalanan." },
            { key: "goalsEnabled" as const, name: "Enable Goals OS Module", desc: "Mengaktifkan fitur modul pencapaian hidup." },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-4">
              <div className="space-y-0.5">
                <h4 className={cn("text-xs font-black", colors.text.inverse)}>{item.name}</h4>
                <p className={cn("text-[10px] font-semibold", colors.text.secondary)}>{item.desc}</p>
              </div>

              <button
                onClick={() => void saveProductConfig({ [item.key]: !productConfig[item.key] })}
                className={cn("outline-none font-bold", colors.text.muted, "hover:text-white transition-colors")}
              >
                {productConfig[item.key] ? (
                  <ToggleRight className={cn("w-9 h-9", colors.success.text)} />
                ) : (
                  <ToggleLeft className="w-9 h-9 text-zinc-800" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
