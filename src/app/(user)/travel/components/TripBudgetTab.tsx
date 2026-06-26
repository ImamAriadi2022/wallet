"use client"

import { Sparkles } from "lucide-react"
import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripBudgetTabProps {
  selectedTrip: Trip
  onUpdateBudget: (id: string, breakdown: any) => void
  onTriggerAI: () => void
}

export default function TripBudgetTab({ selectedTrip, onUpdateBudget, onTriggerAI }: TripBudgetTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Alokasi Anggaran Kategori</h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Edit alokasi anggaran detail. Total budget akan otomatis menyesuaikan.</p>
        </div>
        <button
          onClick={onTriggerAI}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 text-violet-650 hover:bg-violet-500/20 text-xs font-black uppercase tracking-wider cursor-pointer"
        >
          <Sparkles className="w-4 h-4 animate-bounce" />
          ✨ Alokasi AI
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-6 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { key: "transport", label: "Transportasi", color: "bg-blue-500" },
            { key: "accommodation", label: "Akomodasi (Hotel/Villa)", color: "bg-indigo-500" },
            { key: "food", label: "Konsumsi (Makanan)", color: "bg-amber-500" },
            { key: "tourism", label: "Wisata (Tiket masuk)", color: "bg-emerald-500" },
            { key: "shopping", label: "Belanja & Souvenir", color: "bg-pink-500" },
            { key: "emergencyFund", label: "Dana Darurat", color: "bg-red-500" },
            { key: "other", label: "Lain-lain", color: "bg-zinc-500" }
          ].map((cat) => {
            const val = (selectedTrip.budgetBreakdown as any)?.[cat.key] || 0
            return (
              <div key={cat.key} className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-500 uppercase flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                  {cat.label}
                </label>
                <input
                  type="number"
                  value={val || ""}
                  onChange={(e) => {
                    const breakdown: any = { ...(selectedTrip.budgetBreakdown || {
                      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
                    }) };
                    breakdown[cat.key] = Number(e.target.value) || 0;
                    onUpdateBudget(selectedTrip.id, breakdown);
                  }}
                  placeholder="Rp 0"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-1.5 focus:ring-violet-500"
                />
              </div>
            )
          })}
        </div>

        <div className="pt-4 border-t border-zinc-200/20 flex items-center justify-between text-zinc-900 dark:text-white font-extrabold">
          <span className="text-xs font-black uppercase">Total Anggaran Terhitung</span>
          <span className="text-lg font-black text-violet-650 dark:text-violet-400">{formatCurrency(selectedTrip.budget)}</span>
        </div>
      </div>
    </div>
  )
}
