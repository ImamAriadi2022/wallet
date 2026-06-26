"use client"

interface Props {
  billingCycle: "monthly" | "annually"
  onChange: (cycle: "monthly" | "annually") => void
}

export default function BillingCycleToggle({ billingCycle, onChange }: Props) {
  return (
    <div className="flex gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl self-start md:self-center">
      <button
        onClick={() => onChange("monthly")}
        className={`px-3.5 py-1.8 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
          billingCycle === "monthly" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500"
        }`}
      >
        Bulanan
      </button>
      <button
        onClick={() => onChange("annually")}
        className={`px-3.5 py-1.8 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
          billingCycle === "annually" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500"
        }`}
      >
        <span>Tahunan</span>
        <span className="text-[7px] font-black bg-emerald-500/10 text-emerald-500 px-1 py-0.2 rounded">Save 20%</span>
      </button>
    </div>
  )
}
