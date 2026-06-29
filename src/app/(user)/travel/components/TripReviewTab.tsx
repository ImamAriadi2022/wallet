"use client"

import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripReviewTabProps {
  selectedTrip: Trip
  onUpdateTrip: (id: string, data: Partial<Trip>) => void
}

export default function TripReviewTab({ selectedTrip, onUpdateTrip }: TripReviewTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Evaluasi &amp; Review Perjalanan</h4>
          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Analisis hasil pengeluaran aktual vs anggaran rencana setelah trip selesai.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Tingkat Efisiensi Biaya</span>
          <p className="text-2xl font-black text-emerald-500 mt-1">
            {selectedTrip.budget > 0 
              ? `${((selectedTrip.budget - selectedTrip.actualExpense) / selectedTrip.budget * 100).toFixed(0)}%` 
              : "0%"
            }
          </p>
          <span className="text-[9px] text-zinc-400 block mt-0.5">Anggaran Terselamatkan</span>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Selisih Pengeluaran</span>
          <p className={`text-2xl font-black mt-1 ${selectedTrip.budget - selectedTrip.actualExpense >= 0 ? "text-emerald-500" : "text-red-505"}`}>
            {formatCurrency(selectedTrip.budget - selectedTrip.actualExpense)}
          </p>
          <span className="text-[9px] text-zinc-400 block mt-0.5">
            {selectedTrip.budget - selectedTrip.actualExpense >= 0 ? "Lebih Hemat" : "Overbudget"}
          </span>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Kategori Terbesar</span>
          <p className="text-base font-extrabold text-zinc-900 dark:text-white mt-2 truncate">
            {selectedTrip.review?.biggestCategory || "Akomodasi (Hotel)"}
          </p>
          <span className="text-[9px] text-zinc-400 block mt-0.5">Pengeluaran Tertinggi</span>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 p-5 rounded-2xl space-y-4">
        <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Catatan Evaluasi Pengalaman</h5>
        
        <div className="space-y-3">
          <div>
            <label className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-500 block mb-1">Ringkasan Singkat Trip</label>
            <input
              type="text"
              value={selectedTrip.review?.summary || ""}
              onChange={(e) => {
                const rev = selectedTrip.review || { summary: "", costEfficiency: 100, biggestCategory: "Akomodasi", notes: "", lessonsLearned: "" }
                onUpdateTrip(selectedTrip.id, { review: { ...rev, summary: e.target.value } })
              }}
              placeholder="Misal: Trip Bandung sangat memuaskan..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
            />
          </div>

          <div>
            <label className="text-[9px] font-black uppercase text-zinc-455 dark:text-zinc-500 block mb-1">Pelajaran yang Diambil (Lessons Learned)</label>
            <textarea
              rows={3}
              value={selectedTrip.review?.lessonsLearned || ""}
              onChange={(e) => {
                const rev = selectedTrip.review || { summary: "", costEfficiency: 100, biggestCategory: "Akomodasi", notes: "", lessonsLearned: "" }
                onUpdateTrip(selectedTrip.id, { review: { ...rev, lessonsLearned: e.target.value } })
              }}
              placeholder="Misal: Jangan sewa mobil, gunakan motor untuk menghindari macet..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
