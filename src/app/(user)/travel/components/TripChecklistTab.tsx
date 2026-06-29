"use client"

import { Sparkles, Check, Trash2 } from "lucide-react"
import { Trip, TravelChecklistItem } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripChecklistTabProps {
  selectedTrip: Trip
  newChecklistItem: {
    title: string
    category: any
    estimatedCost: string
    notes: string
    referenceLinks: string
  }
  onNewChecklistChange: (item: any) => void
  checklistFilter: string
  onFilterChange: (filter: string) => void
  onAddChecklist: () => void
  onToggleChecklist: (id: string) => void
  onDeleteChecklist: (id: string) => void
  filteredChecklist: TravelChecklistItem[]
  onTriggerAI: () => void
}

const categories = ["Pakaian", "Dokumen", "Elektronik", "Mandi & Kosmetik", "Obat-obatan", "Perlengkapan", "Lain-lain"]

export default function TripChecklistTab({
  selectedTrip, newChecklistItem, onNewChecklistChange,
  checklistFilter, onFilterChange,
  onAddChecklist, onToggleChecklist, onDeleteChecklist,
  filteredChecklist, onTriggerAI
}: TripChecklistTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Kebutuhan &amp; Checklist Barang</h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Centang kebutuhan yang selesai dipersiapkan.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onTriggerAI}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 text-violet-650 hover:bg-violet-500/20 text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-bounce" />
            ✨ Rekomendasi Checklist AI
          </button>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Item Kebutuhan</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Nama barang / kebutuhan"
            value={newChecklistItem.title}
            onChange={(e) => onNewChecklistChange({ ...newChecklistItem, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 text-zinc-900 dark:text-white"
          />
          <select
            value={newChecklistItem.category}
            onChange={(e) => onNewChecklistChange({ ...newChecklistItem, category: e.target.value as any })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Estimasi biaya (opsional)"
            value={newChecklistItem.estimatedCost}
            onChange={(e) => onNewChecklistChange({ ...newChecklistItem, estimatedCost: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white"
          />
          <button
            onClick={onAddChecklist}
            className="w-full px-4 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            Tambah Item
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
          <input
            type="text"
            placeholder="Catatan tambahan (misal: Beli di Tokopedia)"
            value={newChecklistItem.notes}
            onChange={(e) => onNewChecklistChange({ ...newChecklistItem, notes: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="URL Referensi (misal: https://tokopedia.com/...)"
            value={newChecklistItem.referenceLinks}
            onChange={(e) => onNewChecklistChange({ ...newChecklistItem, referenceLinks: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {["All", ...categories].map((cat) => (
          <button
            key={cat}
            onClick={() => onFilterChange(cat)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer ${
              checklistFilter === cat
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white"
                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-850 text-zinc-400 font-bold uppercase tracking-wider text-[9px]">
              <th className="p-3 w-10">Status</th>
              <th className="p-3">Nama Item</th>
              <th className="p-3">Kategori</th>
              <th className="p-3">Estimasi Biaya</th>
              <th className="p-3">Catatan / Link</th>
              <th className="p-3 w-10 text-center">Hapus</th>
            </tr>
          </thead>
          <tbody>
            {filteredChecklist.map((item) => (
              <tr key={item.id} className="border-b border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/50 dark:hover:bg-zinc-850/50 font-semibold">
                <td className="p-3 text-center">
                  <button
                    onClick={() => onToggleChecklist(item.id)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                        item.isCompleted
                          ? "bg-violet-600 border-violet-650 text-white"
                          : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-transparent"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </td>
                <td className={`p-3 ${item.isCompleted ? "line-through text-zinc-400" : "text-zinc-900 dark:text-white"}`}>
                  {item.title}
                </td>
                <td className="p-3">
                  <span className="text-[8px] font-black uppercase border px-2 py-0.5 rounded-full bg-zinc-150 dark:bg-zinc-800 text-zinc-500">
                    {item.category}
                  </span>
                </td>
                <td className="p-3 font-bold text-zinc-800 dark:text-zinc-200">
                  {item.estimatedCost > 0 ? formatCurrency(item.estimatedCost) : "-"}
                </td>
                <td className="p-3 text-zinc-500 dark:text-zinc-400 max-w-[200px] truncate text-[11px]">
                  {item.notes && <span className="block font-medium">{item.notes}</span>}
                  {item.referenceLinks && (
                    <a
                      href={item.referenceLinks}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-505 hover:underline block truncate font-bold"
                    >
                      Referensi Link
                    </a>
                  )}
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => onDeleteChecklist(item.id)}
                    className="text-zinc-450 hover:text-red-500 p-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}

            {filteredChecklist.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-zinc-400 font-medium">
                  Belum ada kebutuhan di kategori ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
