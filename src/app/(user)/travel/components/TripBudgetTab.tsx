"use client"

import { useState, useEffect, useCallback } from "react"
import { Trip, BudgetSubItem } from "@/types"
import { formatCurrency } from "@/lib/formatter"
import { Plus, Trash2, Save } from "lucide-react"

interface TripBudgetTabProps {
  selectedTrip: Trip
  onUpdateBudget: (id: string, breakdown: any) => void
}

interface CategoryConfig {
  key: string
  detailsKey: string
  label: string
  color: string
  showRoute: boolean
}

const categories: CategoryConfig[] = [
  { key: "transport", detailsKey: "transportDetails", label: "Transportasi", color: "bg-blue-500", showRoute: true },
  { key: "accommodation", detailsKey: "accommodationDetails", label: "Akomodasi (Hotel/Villa)", color: "bg-indigo-500", showRoute: false },
  { key: "food", detailsKey: "foodDetails", label: "Konsumsi (Makanan)", color: "bg-amber-500", showRoute: false },
  { key: "tourism", detailsKey: "tourismDetails", label: "Wisata (Tiket masuk)", color: "bg-emerald-500", showRoute: false },
  { key: "shopping", detailsKey: "shoppingDetails", label: "Belanja & Souvenir", color: "bg-pink-500", showRoute: false },
  { key: "other", detailsKey: "otherDetails", label: "Lain-lain", color: "bg-zinc-500", showRoute: false },
]

function cloneDetails(d: BudgetSubItem[]): BudgetSubItem[] {
  return d.map((item) => ({ ...item }))
}

function computeTotal(details: BudgetSubItem[]): number {
  return details.reduce((sum, item) => sum + (item.amount || 0), 0)
}

export default function TripBudgetTab({ selectedTrip, onUpdateBudget }: TripBudgetTabProps) {
  const [showSuccess, setShowSuccess] = useState(false)

  const [local, setLocal] = useState<any>(() => {
    const bd: any = selectedTrip.budgetBreakdown || {}
    const out: any = { emergencyFund: bd.emergencyFund || 0 }
    for (const cat of categories) {
      out[cat.detailsKey] = cloneDetails(bd[cat.detailsKey] || [])
      out[cat.key] = computeTotal(out[cat.detailsKey])
    }
    return out
  })

  useEffect(() => {
    const bd: any = selectedTrip.budgetBreakdown || {}
    setLocal((prev: any) => {
      // Only reset if the prop breakdown is different from our local state
      const next: any = { emergencyFund: bd.emergencyFund || 0 }
      for (const cat of categories) {
        next[cat.detailsKey] = cloneDetails(bd[cat.detailsKey] || [])
        next[cat.key] = computeTotal(next[cat.detailsKey])
      }
      return next
    })
  }, [selectedTrip.budgetBreakdown])

  const updateLocal = useCallback((cat: CategoryConfig, details: BudgetSubItem[]) => {
    setLocal((prev: any) => ({ ...prev, [cat.detailsKey]: details, [cat.key]: computeTotal(details) }))
  }, [])

  const handleAddItem = (cat: CategoryConfig) => {
    const details = cloneDetails(local[cat.detailsKey] || [])
    details.push({ label: "", amount: 0 })
    updateLocal(cat, details)
  }

  const handleRemoveItem = (cat: CategoryConfig, idx: number) => {
    const details = cloneDetails(local[cat.detailsKey] || [])
    details.splice(idx, 1)
    updateLocal(cat, details)
  }

  const handleItemChange = (cat: CategoryConfig, idx: number, field: keyof BudgetSubItem, value: any) => {
    const details = cloneDetails(local[cat.detailsKey] || [])
    details[idx] = { ...details[idx], [field]: value }
    updateLocal(cat, details)
  }

  const handleEmergencyChange = (val: string) => {
    setLocal((prev: any) => ({ ...prev, emergencyFund: Number(val) || 0 }))
  }

  const handleSave = async () => {
    try {
      console.log('[TripBudgetTab] Saving breakdown:', JSON.stringify(local))
      await onUpdateBudget(selectedTrip.id, local)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2500)
    } catch (e) {
      console.error('[TripBudgetTab] Save failed:', e)
    }
  }

  const totalBudget = categories.reduce((sum, cat) => sum + computeTotal(local[cat.detailsKey] || []), 0) + (local.emergencyFund || 0)

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Alokasi Anggaran Detail</h4>
        <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Tambah item anggaran untuk setiap kategori. Klik Simpan setelah selesai mengisi.</p>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const details: BudgetSubItem[] = local[cat.detailsKey] || []
          const total = computeTotal(details)
          return (
            <div key={cat.key} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${cat.color}`} />
                  <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase">{cat.label}</h5>
                  <span className="text-xs font-bold text-violet-650 dark:text-violet-400 ml-2">{formatCurrency(total)}</span>
                </div>
                <button
                  onClick={() => handleAddItem(cat)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-500/10 text-violet-650 hover:bg-violet-500/20 text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Item
                </button>
              </div>

              {details.length === 0 && (
                <p className="text-[10px] text-zinc-400 font-semibold text-center py-2">Belum ada item. Klik &quot;Tambah Item&quot; untuk mengisi anggaran.</p>
              )}

              {details.map((item, idx) => (
                <div key={idx} className="flex flex-wrap items-end gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
                  <div className="flex-1 min-w-[160px]">
                    <label className="text-[9px] font-bold text-zinc-400 uppercase block mb-0.5">Keterangan</label>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => handleItemChange(cat, idx, "label", e.target.value)}
                      placeholder={cat.key === "accommodation" ? "Nama hotel / penginapan" : cat.key === "food" ? "Jenis makanan" : cat.key === "tourism" ? "Nama wisata" : cat.key === "shopping" ? "Nama barang" : "Keterangan"}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  {cat.showRoute && (
                    <>
                      <div className="flex-1 min-w-[130px]">
                        <label className="text-[9px] font-bold text-zinc-400 uppercase block mb-0.5">Keberangkatan</label>
                        <input
                          type="text"
                          value={item.departure || ""}
                          onChange={(e) => handleItemChange(cat, idx, "departure", e.target.value)}
                          placeholder="Stasiun/terminal"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                        />
                      </div>
                      <div className="flex-1 min-w-[130px]">
                        <label className="text-[9px] font-bold text-zinc-400 uppercase block mb-0.5">Pemberhentian</label>
                        <input
                          type="text"
                          value={item.arrival || ""}
                          onChange={(e) => handleItemChange(cat, idx, "arrival", e.target.value)}
                          placeholder="Stasiun/terminal"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div className="w-24">
                    <label className="text-[9px] font-bold text-zinc-400 uppercase block mb-0.5">Biaya</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={item.amount > 0 ? item.amount : ""}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, "")
                        handleItemChange(cat, idx, "amount", raw ? Number(raw) : 0)
                      }}
                      placeholder="Rp"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={() => handleRemoveItem(cat, idx)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        })}

        {/* Dana Darurat — flat nominal */}
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase">Dana Darurat</h5>
          </div>
          <input
            type="text"
            inputMode="numeric"
            value={(local.emergencyFund || 0) > 0 ? local.emergencyFund : ""}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9]/g, "")
              handleEmergencyChange(raw)
            }}
            placeholder="Rp 0"
            className="w-full max-w-xs px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-1.5 focus:ring-violet-500"
          />
          <p className="text-[9px] text-zinc-400 font-medium">Nominal dana darurat untuk pengeluaran tak terduga.</p>
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-200/20 flex items-center justify-between text-zinc-900 dark:text-white font-extrabold">
        <span className="text-xs font-black uppercase">Total Anggaran Terhitung</span>
        <span className="text-lg font-black text-violet-650 dark:text-violet-400">{formatCurrency(totalBudget)}</span>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Simpan Alokasi Anggaran
        </button>
      </div>

      {showSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Perubahan berhasil disimpan
        </div>
      )}
    </div>
  )
}