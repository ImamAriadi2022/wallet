"use client"

import { CalendarRange, ShieldCheck, Coins, Sparkles, ShieldAlert, Plus } from "lucide-react"
import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripOverviewTabProps {
  selectedTrip: Trip
  getTripProgress: (savedAmount: number, budget: number) => number
  emergencyStats: { percent: number; text: string; color: string }
  onOpenSaving: () => void
  onOpenExpense: () => void
  onTriggerItinerary: () => void
}

export default function TripOverviewTab({
  selectedTrip, getTripProgress, emergencyStats,
  onOpenSaving, onOpenExpense, onTriggerItinerary
}: TripOverviewTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-855 p-5 rounded-2xl space-y-4">
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Metrik Finansial Rencana</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Total Target</span>
              <p className="text-lg font-black text-zinc-900 dark:text-white">{formatCurrency(selectedTrip.budget)}</p>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Telah Ditabung</span>
              <p className="text-lg font-black text-amber-500">{formatCurrency(selectedTrip.savedAmount || 0)}</p>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Realisasi Pengeluaran</span>
              <p className="text-lg font-black text-emerald-500">{formatCurrency(selectedTrip.actualExpense)}</p>
            </div>
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">
                {selectedTrip.status === "ACTIVE" || selectedTrip.status === "COMPLETED" ? "Saldo Sisa" : "Kekurangan Dana"}
              </span>
              <p className={`text-lg font-black ${selectedTrip.status === "ACTIVE" || selectedTrip.status === "COMPLETED" ? "text-emerald-500" : "text-red-500"}`}>
                {selectedTrip.status === "ACTIVE" || selectedTrip.status === "COMPLETED" 
                  ? formatCurrency((selectedTrip.savedAmount || 0) - selectedTrip.actualExpense) 
                  : formatCurrency(selectedTrip.budget - (selectedTrip.savedAmount || 0))
                }
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-200/20 w-full space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
              <span>Progress Alokasi Dana Tabungan</span>
              <span>{getTripProgress(selectedTrip.savedAmount || 0, selectedTrip.budget).toFixed(0)}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-zinc-200 dark:bg-zinc-900 overflow-hidden">
              <div 
                className={`h-full rounded-full ${selectedTrip.savedAmount >= selectedTrip.budget ? "bg-emerald-500" : "bg-gradient-to-r from-amber-500 to-amber-400"}`}
                style={{ width: `${Math.min(getTripProgress(selectedTrip.savedAmount || 0, selectedTrip.budget), 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-855 p-5 rounded-2xl space-y-4">
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-violet-500" />
            Travel Advisor: Dana Darurat
          </h4>
          <p className="text-[11px] text-zinc-500 font-semibold leading-relaxed">
            Dana Darurat disisihkan untuk pengeluaran tak terduga (kecelakaan, sakit, kendala tiket, dll.).
          </p>

          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Alokasi Dana Darurat</span>
              <p className="text-base font-extrabold text-zinc-900 dark:text-white">
                {formatCurrency(selectedTrip.budgetBreakdown?.emergencyFund || 0)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Risk Category</span>
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border inline-block mt-1 ${emergencyStats.color}`}>
                {emergencyStats.text}
              </span>
            </div>
          </div>

          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold bg-white dark:bg-zinc-900/60 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 leading-relaxed">
            💡 **Saran AI**: {
              emergencyStats.percent < 5 
                ? "Alokasi sangat rendah! Tingkatkan dana darurat minimal hingga 10% untuk memitigasi risiko perjalanan tak terduga."
                : emergencyStats.percent <= 15
                  ? "Anggaran darurat cukup baik. Namun jika bepergian jauh, pertimbangkan meningkatkannya hingga 15%."
                  : "Persentase dana darurat Anda sangat aman. Perjalanan Anda terlindungi dari risiko finansial mendadak!"
            }
          </div>
        </div>
      </div>

      {selectedTrip.status === "SAVING" && (
        <div className="border border-dashed border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">Menabung secara Terintegrasi</h5>
            <p className="text-[11px] text-zinc-400 font-semibold">Tarik saldo dari akun kas / e-wallet dan masukkan ke tabungan perjalanan.</p>
          </div>
          <button
            onClick={onOpenSaving}
            className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <Coins className="w-4 h-4" />
            Tabung Sekarang
          </button>
        </div>
      )}

      {selectedTrip.status === "ACTIVE" && (
        <div className="border border-zinc-100 dark:border-zinc-850 bg-rose-500/5 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h5 className="font-extrabold text-xs text-rose-650 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Trip Aktif! Catat Pengeluaran Lapangan
            </h5>
            <p className="text-[11px] text-zinc-500 font-semibold">Catat setiap pengeluaran di lapangan untuk melakukan pemantauan anggaran otomatis.</p>
          </div>
          <button
            onClick={onOpenExpense}
            className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Catat Pengeluaran Trip
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <CalendarRange className="w-4.5 h-4.5 text-violet-500" />
            Rencana Itinerary Perjalanan
          </h4>
          <button
            onClick={onTriggerItinerary}
            className="flex items-center gap-1 text-[10px] font-black uppercase text-violet-650 hover:text-violet-500 bg-violet-500/10 px-2.5 py-1.5 rounded-xl cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            ✨ Susun Rencana AI
          </button>
        </div>
        
        <div className="bg-zinc-50 dark:bg-zinc-955 p-4 rounded-xl text-xs font-semibold leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line border border-zinc-150 dark:border-zinc-850 min-h-[100px]">
          {selectedTrip.review?.notes ? (
            selectedTrip.review.notes
          ) : (
            <div className="text-center py-6 text-zinc-400 dark:text-zinc-500 font-medium">
              Belum ada Itinerary. Gunakan tombol &quot;✨ Susun Rencana AI&quot; untuk membuat rancangan perjalanan harian instan.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
