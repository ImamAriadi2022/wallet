"use client"

import { motion } from "framer-motion"
import { AlertCircle } from "lucide-react"

interface Props {
  isConsented: boolean
  totalCash: number
  totalExpense: number
  formatIDR: (n: number) => string
}

export default function AdvisorFinance({ isConsented, totalCash, totalExpense, formatIDR }: Props) {
  if (!isConsented) {
    return (
      <motion.div
        key="finance"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center py-10 text-center"
      >
        <AlertCircle className="w-8 h-8 text-zinc-400 mb-2" />
        <p className="text-[11px] text-zinc-400">Persetujuan AI nonaktif. Aktifkan persetujuan privasi terlebih dahulu.</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      key="finance"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-4 text-xs"
    >
      <div className="bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 rounded-2xl p-4">
        <span className="text-[8px] bg-violet-600/10 text-violet-600 dark:text-violet-400 font-black px-1.5 py-0.5 rounded">Rekomendasi Utama</span>
        <h4 className="font-bold text-zinc-900 dark:text-white mt-2">Optimalisasi Tabungan & Pengeluaran</h4>
        <p className="text-[10px] text-zinc-550 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
          Berdasarkan kas aktif Anda sebesar <span className="text-zinc-900 dark:text-white font-bold">{formatIDR(totalCash)}</span> dan pengeluaran bulan ini senilai <span className="text-red-500 font-bold">{formatIDR(totalExpense)}</span>, sistem mendeteksi rasio tabungan yang sehat.
        </p>
        <div className="mt-3 text-[10px] text-zinc-550 dark:text-zinc-450 font-semibold space-y-1.5 border-t border-zinc-100 dark:border-zinc-850 pt-2.5">
          <p className="flex items-start gap-1">
            <span className="text-violet-500">1.</span> Pindahkan Rp 1.500.000 dari DANA ke Seabank untuk memperoleh bunga pasif harian.
          </p>
          <p className="flex items-start gap-1">
            <span className="text-violet-500">2.</span> Kurangi pengeluaran kategori makanan ringan (seperti kopi harian) sekitar 15% untuk mempercepat tercapainya target &quot;Dana Laptop&quot;.
          </p>
        </div>
      </div>

      <div className="border border-zinc-150 dark:border-zinc-850 rounded-2xl p-4">
        <h4 className="font-bold text-zinc-900 dark:text-white text-xs">Prediksi Arus Kas (Next Month)</h4>
        <div className="grid grid-cols-2 gap-2 mt-3 text-center">
          <div className="bg-zinc-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
            <span className="text-[8px] font-bold text-zinc-400 uppercase">Saran Investasi</span>
            <p className="text-xs font-black text-emerald-500 mt-1">Sangat Aman</p>
          </div>
          <div className="bg-zinc-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
            <span className="text-[8px] font-bold text-zinc-400 uppercase">Stabilitas Finansial</span>
            <p className="text-xs font-black text-violet-500 mt-1">94/100</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
