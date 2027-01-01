"use client"

import React from "react"
import { motion } from "framer-motion"
import { Plus, Calendar, MapPin, Gift } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { WeddingEvent } from "@/types"
import type { Account } from "@/types"

interface KondanganTabProps {
  weddingEvents: WeddingEvent[]
  totalKondanganSpent: number
  rataRataKondangan: number
  jumlahAcara: number
  kondanganForm: {
    personName: string
    eventType: string
    eventDate: string
    amount: string
    accountId: string
    location: string
    notes: string
  }
  setKondanganForm: React.Dispatch<React.SetStateAction<{
    personName: string
    eventType: string
    eventDate: string
    amount: string
    accountId: string
    location: string
    notes: string
  }>>
  handleSaveKondangan: (e: React.FormEvent) => Promise<void>
  paymentAccounts: Account[]
}

export default function KondanganTab({
  weddingEvents,
  totalKondanganSpent,
  rataRataKondangan,
  jumlahAcara,
  kondanganForm,
  setKondanganForm,
  handleSaveKondangan,
  paymentAccounts
}: KondanganTabProps) {
  return (
    <motion.div
      key="kondangan"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="grid grid-cols-3 gap-6"
    >
      {/* Left Side: Stats & Events List */}
      <div className="col-span-2 space-y-5">
        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5">
            <span className="text-[9px] uppercase font-bold text-[var(--text-tertiary)] block">Total Pengeluaran</span>
            <span className="text-lg font-black text-[var(--text-primary)] mt-1 block">{formatCurrency(totalKondanganSpent)}</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5">
            <span className="text-[9px] uppercase font-bold text-[var(--text-tertiary)] block">Rata-rata Amplop</span>
            <span className="text-lg font-black text-[var(--text-primary)] mt-1 block">{formatCurrency(Math.round(rataRataKondangan))}</span>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5">
            <span className="text-[9px] uppercase font-bold text-[var(--text-tertiary)] block">Jumlah Acara</span>
            <span className="text-lg font-black text-[var(--text-primary)] mt-1 block">{jumlahAcara}</span>
          </div>
        </div>

        <div className="space-y-2">
          {weddingEvents.length > 0 ? (
            [...weddingEvents]
              .sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime())
              .map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-5 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <p className="text-sm font-bold text-[var(--text-primary)]">{event.personName}</p>
                      <span className="text-[9px] bg-pink-950/40 text-pink-400 border border-pink-900/30 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                        {event.eventType}
                      </span>
                    </div>
                    <div className="flex items-center gap-3.5 mt-1.5 text-xs text-[var(--text-tertiary)] font-semibold">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                        {event.eventDate}
                      </span>
                      {event.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
                          {event.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-black text-pink-400 shrink-0 ml-3">
                    {formatCurrency(event.amount)}
                  </span>
                </div>
              ))
          ) : (
            <div className="text-center py-12 text-[var(--text-tertiary)] text-sm">Belum ada catatan kondangan.</div>
          )}
        </div>
      </div>

      {/* Right Side: Add Kondangan Form */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 h-fit">
        <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2 mb-4">
          <Gift className="w-4 h-4 text-violet-400" />
          Tambah Kondangan
        </h3>
        <form onSubmit={handleSaveKondangan} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nama Penerima / Acara</label>
            <input
              type="text"
              value={kondanganForm.personName}
              onChange={(e) => setKondanganForm(prev => ({ ...prev, personName: e.target.value }))}
              placeholder="Cth: Rian & Susi"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Jenis Acara</label>
              <select
                value={kondanganForm.eventType}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, eventType: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              >
                {["Pernikahan", "Khitanan", "Syukuran", "Wisuda", "Ulang Tahun", "Lainnya"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tanggal</label>
              <input
                type="date"
                value={kondanganForm.eventDate}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, eventDate: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nominal (Rp)</label>
              <input
                type="number"
                value={kondanganForm.amount}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Akun</label>
              <select
                value={kondanganForm.accountId}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, accountId: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              >
                {paymentAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Lokasi</label>
              <input
                type="text"
                value={kondanganForm.location}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, location: e.target.value }))}
                placeholder="Cth: Jakarta"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Catatan</label>
              <input
                type="text"
                value={kondanganForm.notes}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Cth: Teman Kantor"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Simpan Kondangan
          </button>
        </form>
      </div>
    </motion.div>
  )
}
