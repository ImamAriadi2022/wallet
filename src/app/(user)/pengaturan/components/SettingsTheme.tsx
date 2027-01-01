"use client"

import { useApp } from "@/context/AppContext"
import { useTheme, type ThemeMode } from "@/context/ThemeContext"
import { Sun, Moon, Monitor, SlidersHorizontal, Info, ToggleLeft, ToggleRight } from "lucide-react"

const THEME_OPTIONS: { id: ThemeMode; label: string; desc: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", desc: "Tampilan terang bersih", icon: Sun },
  { id: "dark", label: "Dark", desc: "Tampilan gelap kontras", icon: Moon },
  { id: "system", label: "System", desc: "Ikuti pengaturan perangkat", icon: Monitor },
]

export default function SettingsTheme() {
  const { featureFlags, setFeatureFlag } = useApp()
  const { theme, setTheme } = useTheme()

  return (
    <div className="space-y-6">
      {/* Appearance / Theme Switcher (design.md Section 4) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 space-y-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)] tracking-tight">Tampilan</h3>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            Pilih tema Light, Dark, atau ikuti preferensi sistem operasi Anda.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 p-1 bg-[var(--surface-secondary)] rounded-[12px] border border-[var(--border)]">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const active = theme === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-[10px] text-[13px] font-medium transition-all min-h-[44px] cursor-pointer ${
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border)] shadow-[var(--shadow-card)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.75} />
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Existing Feature Preference Toggle (preserved logic) */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)] tracking-tight">Preferensi Fitur Pengguna</h3>
        </div>
        <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
          Atur preferensi fitur yang memengaruhi pengalaman Anda di halaman Teams. Perubahan akan disimpan ke database akun Anda.
        </p>

        <div className="space-y-2">
          {[
            { key: "ENABLE_TEAMS" as const, label: "Aktifkan Modul Teams", desc: "Membuka halaman workspace kolaboratif tim / delegasi tugas." }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-3.5 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[10px]">
              <div>
                <span className="text-[13px] font-medium text-[var(--text-primary)]">{item.label}</span>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => setFeatureFlag(item.key, !featureFlags[item.key])}
                className="transition-colors cursor-pointer"
                aria-label={item.label}
              >
                {featureFlags[item.key] ? (
                  <ToggleRight className="w-9 h-9 text-[var(--accent)]" strokeWidth={1.75} />
                ) : (
                  <ToggleLeft className="w-9 h-9 text-[var(--text-tertiary)]" strokeWidth={1.75} />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[14px] p-4 flex gap-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
        <Info className="w-4 h-4 text-[var(--info)] shrink-0 mt-0.5" strokeWidth={1.75} />
        <p>
          <span className="text-[var(--text-primary)] font-medium">Petunjuk:</span> Cobalah matikan <span className="text-[var(--accent)] font-medium">ENABLE_TEAMS</span>, lalu buka halaman Teams di sidebar. Akses fitur akan disesuaikan dengan preferensi tersimpan Anda.
        </p>
      </div>
    </div>
  )
}
