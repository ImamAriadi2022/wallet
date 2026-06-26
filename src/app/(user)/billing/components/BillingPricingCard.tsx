"use client"

import { Check } from "lucide-react"

interface Plan {
  name: string
  priceMonthly: number
  priceAnnually: number
  features: string[]
  desc: string
}

interface Props {
  plan: Plan
  billingCycle: "monthly" | "annually"
  isCurrent: boolean
  onSelect: (name: string) => void
}

export default function BillingPricingCard({ plan, billingCycle, isCurrent, onSelect }: Props) {
  const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceAnnually

  return (
    <div
      className={`bg-white dark:bg-zinc-900 border rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden transition-all shadow-sm ${
        isCurrent
          ? "border-violet-600 dark:border-violet-500 ring-2 ring-violet-500/15"
          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
    >
      {isCurrent && (
        <div className="absolute right-[-32px] top-[14px] rotate-45 bg-violet-600 text-white text-[8px] font-black uppercase py-1 px-8 tracking-wider text-center select-none shadow">
          Aktif
        </div>
      )}

      <div>
        <h3 className="text-sm font-black text-zinc-900 dark:text-white">{plan.name}</h3>
        <p className="text-[10px] text-zinc-450 dark:text-zinc-400 mt-1 leading-relaxed">{plan.desc}</p>

        <div className="my-6">
          <span className="text-2xl font-black text-zinc-900 dark:text-white">${price}</span>
          <span className="text-[10px] text-zinc-400 font-bold"> / bulan</span>
        </div>

        <div className="w-full border-t border-zinc-100 dark:border-zinc-850 my-4" />

        <ul className="space-y-2.5 text-[10px] font-semibold text-zinc-650 dark:text-zinc-400">
          {plan.features.map((feat, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-violet-500 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 pt-4">
        {isCurrent ? (
          <button
            disabled
            className="w-full bg-zinc-100 dark:bg-zinc-850 text-zinc-500 rounded-xl py-2.5 text-xs font-bold border border-zinc-200 dark:border-zinc-800 cursor-not-allowed"
          >
            Plan Aktif
          </button>
        ) : (
          <button
            onClick={() => onSelect(plan.name)}
            className="w-full nx-btn-primary-solid text-white rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer"
          >
            Pilih {plan.name}
          </button>
        )}
      </div>
    </div>
  )
}
