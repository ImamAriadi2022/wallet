"use client"

type FilterType = "ALL" | "USER_OPS" | "AI_AUDIT"

interface Props {
  filterType: FilterType
  onChange: (type: FilterType) => void
}

const filters: { key: FilterType; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "USER_OPS", label: "Operasi Pengguna" },
  { key: "AI_AUDIT", label: "Audit Akses AI" },
]

export default function ActivityFilters({ filterType, onChange }: Props) {
  return (
    <div className="flex gap-2 bg-zinc-100 dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl self-start sm:self-center">
      {filters.map((f) => (
        <button
          key={f.key}
          onClick={() => onChange(f.key)}
          className={`px-3 py-1.8 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
            filterType === f.key
              ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm"
              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
