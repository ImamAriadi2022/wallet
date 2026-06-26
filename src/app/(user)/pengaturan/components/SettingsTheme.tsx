"use client"

import { useApp } from "@/context/AppContext"
import { Sparkles, Info, ToggleLeft, ToggleRight } from "lucide-react"

export default function SettingsTheme() {
  const { featureFlags, setFeatureFlag } = useApp()

  return (
    <>
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Admin Feature Flags (Monetization Simulation)</h3>
        </div>
        <p className="text-[10px] text-zinc-400 mb-4 leading-relaxed font-semibold">
          Simulasikan pembatasan fitur premium dan monetisasi. Toggle flags di bawah ini untuk melihat efek penguncian layar / menu secara live pada halaman **Billing**, **Teams**, dan modul **AI**.
        </p>

        <div className="space-y-2.5">
          {[
            { key: "ENABLE_BILLING" as const, label: "Aktifkan Modul Billing", desc: "Membuka halaman penawaran paket / pembayaran / billing." },
            { key: "ENABLE_TEAMS" as const, label: "Aktifkan Modul Teams", desc: "Membuka halaman workspace kolaboratif tim / delegasi tugas." },
            { key: "ENABLE_AI_PREMIUM" as const, label: "Aktifkan AI Premium Advisor", desc: "Membuka fitur asisten AI keuangan & goals tingkat lanjut." },
            { key: "ENABLE_PAYMENT_GATEWAY" as const, label: "Aktifkan Midtrans Sandbox Gateway", desc: "Membuka interface form pengisian kartu pembayaran demo." }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-150 dark:border-zinc-850 rounded-2xl">
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white">{item.label}</span>
                <p className="text-[9px] text-zinc-400 mt-0.5">{item.desc}</p>
              </div>
              <button
                onClick={() => setFeatureFlag(item.key, !featureFlags[item.key])}
                className="text-violet-650 hover:text-violet-500 transition-colors"
              >
                {featureFlags[item.key] ? (
                  <ToggleRight className="w-10 h-10" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-zinc-400" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-amber-500/5 border border-amber-500/15 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed font-semibold text-zinc-650 dark:text-zinc-450">
        <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <p>
          <span className="text-zinc-900 dark:text-white font-bold">Petunjuk Pengujian:</span> Cobalah matikan <span className="text-violet-500">ENABLE_TEAMS</span>, lalu navigasikan ke halaman Teams di sidebar. Sistem akan langsung mengunci akses workspace dengan lock screen interaktif.
        </p>
      </div>
    </>
  )
}
