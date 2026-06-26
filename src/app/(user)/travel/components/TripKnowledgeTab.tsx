"use client"

import { Star } from "lucide-react"
import { Trip } from "@/types"

interface TripKnowledgeTabProps {
  selectedTrip: Trip
  newKnowledgeItem: {
    category: any
    title: string
    rating: number
    notes: string
  }
  onNewKnowledgeChange: (item: any) => void
  onAddKnowledge: () => void
}

export default function TripKnowledgeTab({
  selectedTrip, newKnowledgeItem, onNewKnowledgeChange, onAddKnowledge
}: TripKnowledgeTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Travel Knowledge Base</h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Tulis ulasan hotel, kuliner, dan tips transportasi untuk referensi masa depan.</p>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Konten Ulasan</h5>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={newKnowledgeItem.category}
            onChange={(e) => onNewKnowledgeChange({ ...newKnowledgeItem, category: e.target.value as any })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
          >
            {["Hotel", "Transport", "Food", "Tourism", "Experience"].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Nama Tempat / Hotel / Kuliner"
            value={newKnowledgeItem.title}
            onChange={(e) => onNewKnowledgeChange({ ...newKnowledgeItem, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
          />
          <select
            value={newKnowledgeItem.rating}
            onChange={(e) => onNewKnowledgeChange({ ...newKnowledgeItem, rating: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
          >
            {[5, 4, 3, 2, 1].map(r => (
              <option key={r} value={r}>Rating: {r} Bintang</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Detail ulasan pribadi (misal: Nyaman, wifi kencang, tapi sarapan biasa)"
            value={newKnowledgeItem.notes}
            onChange={(e) => onNewKnowledgeChange({ ...newKnowledgeItem, notes: e.target.value })}
            className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
          />
          <button
            onClick={onAddKnowledge}
            className="px-6 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            Simpan Ulasan
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {selectedTrip.knowledgeBase?.map((item) => (
          <div 
            key={item.id} 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 p-4.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full border border-sky-500/20 text-sky-505 bg-sky-500/10">
                  {item.category}
                </span>
                <div className="flex items-center text-amber-500">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>
              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{item.title}</h5>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">{item.notes}</p>
            </div>
          </div>
        ))}

        {(selectedTrip.knowledgeBase?.length || 0) === 0 && (
          <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-955 rounded-2xl text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 font-medium">
            Belum ada ulasan tersimpan untuk trip ini.
          </div>
        )}
      </div>
    </div>
  )
}
