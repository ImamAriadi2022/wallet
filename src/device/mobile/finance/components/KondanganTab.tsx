"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, Calendar, MapPin, TrendingUp, Hash, Calculator, CalendarDays } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { WeddingEvent } from "@/types"

interface KondanganTabProps {
  weddingEvents: WeddingEvent[]
  setKondanganModalOpen: (open: boolean) => void
  totalKondanganSpent: number
  rataRataKondangan: number
  jumlahAcara: number
  pengeluaranTahunIni: number
}

export default function KondanganTab({
  weddingEvents,
  setKondanganModalOpen,
  totalKondanganSpent,
  rataRataKondangan,
  jumlahAcara,
  pengeluaranTahunIni
}: KondanganTabProps) {
  return (
    <motion.div
      key="kondangan"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-5"
    >
      {/* Header and Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">Amplop Kondangan</h3>
          <p className="text-[10px] text-zinc-500 mt-0.5">Catatan pemberian uang sumbangan</p>
        </div>
        <button
          onClick={() => setKondanganModalOpen(true)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah Acara</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total Pengeluaran */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Total Pengeluaran</span>
            <TrendingUp className="w-4 h-4 text-violet-400" />
          </div>
          <p className="text-sm font-black text-white">{formatCurrency(totalKondanganSpent)}</p>
        </div>

        {/* Jumlah Acara */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Jumlah Acara</span>
            <Hash className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-sm font-black text-white">{jumlahAcara} Acara</p>
        </div>

        {/* Rata-rata per Acara */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Rata-rata</span>
            <Calculator className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-sm font-black text-white">{formatCurrency(Math.round(rataRataKondangan))}</p>
        </div>

        {/* Tahun Ini */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Tahun Ini</span>
            <CalendarDays className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-sm font-black text-white">{formatCurrency(pengeluaranTahunIni)}</p>
        </div>
      </div>

      {/* Kondangan Events List */}
      <div className="space-y-2">
        <h4 className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Daftar Acara</h4>
        {weddingEvents.length > 0 ? (
          [...weddingEvents]
            .sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime())
            .map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/85 rounded-2xl px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white truncate">{event.personName}</p>
                    <span className="text-[8px] bg-pink-950/40 text-pink-400 border border-pink-900/30 px-1.5 py-0.25 rounded-md font-bold uppercase tracking-wider shrink-0">
                      {event.eventType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 mt-1 text-[9px] text-zinc-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                      {event.eventDate}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-600" />
                        {event.location}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-black text-pink-400 shrink-0 ml-3">
                  {formatCurrency(event.amount)}
                </span>
              </div>
            ))
        ) : (
          <div className="text-center py-10 text-zinc-500 text-xs">Belum ada catatan kondangan.</div>
        )}
      </div>
    </motion.div>
  )
}
