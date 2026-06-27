"use client"
import type { FeatureStatus, ModuleFlags } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import AdminHeader from "../../components/AdminHeader"

interface AdminFeatureFlagsProps {
  moduleFlags: ModuleFlags
  setModuleFlag: (key: keyof ModuleFlags, status: FeatureStatus) => void
}

export default function AdminFeatureFlags({ moduleFlags, setModuleFlag }: AdminFeatureFlagsProps) {
  return (
    <div className="space-y-6">
      <AdminHeader
        title="Feature Flags Manager"
        description="Mengontrol rollout fitur platform NEXAI secara real-time tanpa mengubah source code."
      />

      <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-6", shadows.sm, "space-y-6")}>
        <div className={cn("divide-y", colors.border.light)}>
          {[
            { key: "goals" as const, name: "Goals OS Module", desc: "Modul pengaturan target finansial, roadmap, dan capaian hidup." },
            { key: "travel" as const, name: "Travel Planning Module", desc: "Modul menabung travel saving, checklist barang, dan agenda harian." },
            { key: "wishlist" as const, name: "Wishlist OS Module", desc: "Modul tabungan impian dengan AI weekly saving calculator." },
            { key: "teams" as const, name: "Teams Workspace Module", desc: "Modul kolaborasi multi-user, pembagian tugas proyek tim." },
            { key: "aiFeatures" as const, name: "AI Core Engines Integration", desc: "Modul pemicu asisten kecerdasan NEXAI." },
            { key: "billing" as const, name: "Billing Systems Module", desc: "Portal pemilihan paket billing, invoice, dan coupon code." },
            { key: "notifications" as const, name: "Global Notification Systems", desc: "Layanan penyalur notifikasi tugas dan target real-time." },
            { key: "publicSharing" as const, name: "Public URL Sharing Gate", desc: "Fasilitas share link publik untuk goals/trips." },
            { key: "activityFeed" as const, name: "Activity Logs Module", desc: "Menu penampil data transparansi audit data dan aktivitas." },
            { key: "socialModule" as const, name: "Social & Kondangan Module", desc: "Portal pencatatan sumbangan perkumpulan dan interaksi sosial." },
          ].map((f) => {
            const currentStatus = moduleFlags[f.key] || "ENABLED"
            return (
              <div key={f.key} className="flex flex-col sm:flex-row sm:items-center justify-between py-4.5 gap-4">
                <div className="space-y-1">
                  <h4 className={cn(typography.body.small, "font-black", colors.text.inverse)}>{f.name}</h4>
                  <p className="text-[10px] text-zinc-450 font-semibold">{f.desc}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={cn("px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide",
                    currentStatus === "ENABLED"
                      ? cn(colors.success.bg, colors.success.border, colors.success.text)
                      : currentStatus === "BETA"
                      ? cn(colors.primary.bg, colors.primary.border, colors.primary.text)
                      : currentStatus === "DEPRECATED"
                      ? cn(colors.warning.bg, colors.warning.border, colors.warning.text)
                      : cn(colors.danger.bg, colors.danger.border, colors.danger.text)
                  )}>
                    {currentStatus}
                  </span>

                  <select
                    value={currentStatus}
                    onChange={(e) => setModuleFlag(f.key, e.target.value as FeatureStatus)}
                    className={cn("bg-zinc-950 border", colors.border.light, radius.xl, "px-2.5 py-1.5 text-[10px] font-bold", colors.text.inverse, "outline-none focus:border-emerald-500 transition-colors")}
                  >
                    <option value="ENABLED">ENABLED</option>
                    <option value="BETA">BETA</option>
                    <option value="DEPRECATED">DEPRECATED</option>
                    <option value="DISABLED">DISABLED</option>
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
