"use client"
import type { FeatureStatus, ModuleFlags } from "@/types"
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

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="divide-y divide-zinc-800">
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
                  <h4 className="text-xs font-black text-white">{f.name}</h4>
                  <p className="text-[10px] text-zinc-450 font-semibold">{f.desc}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                    currentStatus === "ENABLED"
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : currentStatus === "BETA"
                      ? "bg-violet-500/10 border border-violet-500/20 text-violet-400"
                      : currentStatus === "DEPRECATED"
                      ? "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                      : "bg-red-500/10 border border-red-500/20 text-red-400"
                  }`}>
                    {currentStatus}
                  </span>

                  <select
                    value={currentStatus}
                    onChange={(e) => setModuleFlag(f.key, e.target.value as FeatureStatus)}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-white outline-none focus:border-emerald-500 transition-colors"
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
