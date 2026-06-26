"use client"

type Tab = "active" | "snoozed" | "completed"

interface Props {
  activeTab: Tab
  badges: Record<Tab, number>
  onChange: (tab: Tab) => void
}

const tabs: { key: Tab; label: string }[] = [
  { key: "active", label: "Aktif" },
  { key: "snoozed", label: "Ditunda" },
  { key: "completed", label: "Selesai" },
]

export default function CampaignTabs({ activeTab, badges, onChange }: Props) {
  return (
    <div className="flex gap-2 border-b border-zinc-800 pb-3">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === t.key
              ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          {t.label}
          {badges[t.key] > 0 && (
            <span className="ml-1.5 bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded text-[9px]">{badges[t.key]}</span>
          )}
        </button>
      ))}
    </div>
  )
}
