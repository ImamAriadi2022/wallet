"use client"

import React from "react"
import { motion } from "framer-motion"
import { Gift, X, Plus } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Account } from "@/types"

interface KondanganModalProps {
  isOpen: boolean
  onClose: () => void
  handleSaveKondangan: (e: React.FormEvent) => Promise<void>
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
  paymentAccounts: Account[]
}

export default function KondanganModal({
  isOpen,
  onClose,
  handleSaveKondangan,
  kondanganForm,
  setKondanganForm,
  paymentAccounts
}: KondanganModalProps) {
  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 15 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 15 }}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[var(--border)]">
          <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2">
            <Gift className="w-4 h-4 text-violet-400" />
            Tambah Catatan Kondangan
          </h3>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveKondangan} className="p-5 space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nama Penerima / Acara</label>
            <input
              type="text"
              value={kondanganForm.personName}
              onChange={(e) => setKondanganForm(prev => ({ ...prev, personName: e.target.value }))}
              placeholder="Cth: Rian & Susi"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Jenis Acara</label>
              <select
                value={kondanganForm.eventType}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, eventType: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500 appearance-none"
              >
                {["Pernikahan", "Khitanan", "Syukuran", "Wisuda", "Ulang Tahun", "Lainnya"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tanggal Acara</label>
              <input
                type="date"
                value={kondanganForm.eventDate}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, eventDate: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Nominal Amplop (Rp)</label>
              <input
                type="number"
                value={kondanganForm.amount}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0"
                min="1"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Sumber Akun</label>
              <select
                value={kondanganForm.accountId}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, accountId: e.target.value }))}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500 appearance-none"
                required
              >
                {paymentAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>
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
                placeholder="Cth: Balai Kartini"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Catatan</label>
              <input
                type="text"
                value={kondanganForm.notes}
                onChange={(e) => setKondanganForm(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Cth: Teman SD"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-violet-600 hover:bg-violet-750 text-white py-3 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 mt-2"
          >
            <Plus className="w-4 h-4" />
            Simpan Kondangan
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
