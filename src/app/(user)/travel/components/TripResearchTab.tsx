"use client"

import { Trash2, ChevronRight } from "lucide-react"
import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripResearchTabProps {
  selectedTrip: Trip
  newResearchItem: {
    category: any
    vendor: string
    price: string
    researchDate: string
    referenceUrl: string
    notes: string
    departurePoint: string
    arrivalPoint: string
  }
  onNewResearchChange: (item: any) => void
  onAddResearch: () => void
  onDeleteResearch: (id: string) => void
}

export default function TripResearchTab({
  selectedTrip, newResearchItem, onNewResearchChange,
  onAddResearch, onDeleteResearch
}: TripResearchTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Riset &amp; Perbandingan Biaya</h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Catat hasil riset vendor, hotel, dan transportasi sebelum memesan.</p>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-955 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Data Riset</h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <select
            value={newResearchItem.category}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, category: e.target.value as any })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
          >
            {["Transport", "Hotel", "Food", "Tourism", "Rental Vehicle", "Emergency"].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Nama Vendor / Hotel / Maskapai"
            value={newResearchItem.vendor}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, vendor: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Harga Rp"
            value={newResearchItem.price}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, price: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white"
          />
          <button
            onClick={onAddResearch}
            className="w-full px-4 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            Simpan Riset
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="date"
            value={newResearchItem.researchDate}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, researchDate: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
          />
          <input
            type="text"
            placeholder="URL Tautan Referensi"
            value={newResearchItem.referenceUrl}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, referenceUrl: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
          />
          <input
            type="text"
            placeholder="Catatan hasil riset (misal: Sudah termasuk sarapan)"
            value={newResearchItem.notes}
            onChange={(e) => onNewResearchChange({ ...newResearchItem, notes: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
          />
        </div>

        {newResearchItem.category === "Transport" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
            <input
              type="text"
              placeholder="Titik Keberangkatan (misal: Gambir)"
              value={newResearchItem.departurePoint}
              onChange={(e) => onNewResearchChange({ ...newResearchItem, departurePoint: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
            />
            <input
              type="text"
              placeholder="Titik Turun / Tujuan (misal: Bandung)"
              value={newResearchItem.arrivalPoint}
              onChange={(e) => onNewResearchChange({ ...newResearchItem, arrivalPoint: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {selectedTrip.research?.map((res) => (
          <div 
            key={res.id} 
            className="bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 p-4.5 rounded-2xl relative group"
          >
            <button
              onClick={() => onDeleteResearch(res.id)}
              className="absolute top-3 right-3 text-zinc-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border border-sky-500/20 text-sky-500 bg-sky-500/10">
                {res.category}
              </span>
              <span className="text-[10px] text-zinc-400 font-bold">{res.researchDate}</span>
            </div>

            <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{res.vendor}</h5>
            <p className="text-sm font-black text-violet-650 dark:text-violet-400 mt-1">{formatCurrency(res.price)}</p>

            {res.category === "Transport" && (res.departurePoint || res.arrivalPoint) && (
              <div className="text-[10px] font-bold text-zinc-550 dark:text-zinc-400 mt-1.5 flex items-center gap-1.5 bg-zinc-100/50 dark:bg-zinc-900/60 p-2 rounded-xl border border-zinc-200/20">
                <span className="truncate">{res.departurePoint || "Gambir"}</span>
                <span className="text-violet-500 font-extrabold">&rarr;</span>
                <span className="truncate">{res.arrivalPoint || "Bandung"}</span>
              </div>
            )}
            
            {res.notes && <p className="text-[10px] font-medium text-zinc-550 dark:text-zinc-400 mt-2 bg-white dark:bg-zinc-900/60 p-2 rounded-lg border border-zinc-100 dark:border-zinc-800">{res.notes}</p>}
            {res.referenceUrl && (
              <a 
                href={res.referenceUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[10px] font-black text-violet-500 hover:underline inline-flex items-center gap-0.5 mt-2.5"
              >
                Buka Link Website
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        ))}

        {(selectedTrip.research?.length || 0) === 0 && (
          <div className="col-span-2 text-center py-10 bg-zinc-50 dark:bg-zinc-950 rounded-2xl text-zinc-400 border border-dashed border-zinc-205 dark:border-zinc-800 font-medium">
            Belum ada data riset biaya. Gunakan form di atas untuk mencatat riset pertama Anda.
          </div>
        )}
      </div>
    </div>
  )
}
