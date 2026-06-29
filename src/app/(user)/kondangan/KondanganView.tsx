'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { formatCurrency, formatDate } from '@/lib/formatter'
import {
  Gift,
  Calendar,
  Sparkles,
  HeartHandshake,
  BarChart3,
  MapPin,
  ChevronRight,
  TrendingUp,
  Hash,
  Calculator,
  CalendarDays,
  Plus,
  X,
  User,
  Tag,
  MapPinned,
  Wallet,
  FileText,
  Banknote,
} from 'lucide-react'
import Link from 'next/link'

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
}

const overlayVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 200, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

const eventTypeColors: Record<string, string> = {
  Pernikahan: 'bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 border-pink-200/50 dark:border-pink-800/80',
  Khitanan: 'bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border-sky-200/50 dark:border-sky-800/80',
  Syukuran: 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/80',
  Wisuda: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-800/80',
  'Ulang Tahun': 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/80',
}

const defaultBadge = 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200/50 dark:border-zinc-800/80'

const eventTypes = ['Pernikahan', 'Khitanan', 'Syukuran', 'Wisuda', 'Ulang Tahun', 'Lainnya']

function todayString() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export default function KondanganView() {
  const { weddingEvents, addWeddingEvent, accounts, addTransaction, updateAccountBalance } = useApp()
  const currentYear = new Date().getFullYear()

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    personName: '',
    eventType: 'Pernikahan',
    eventDate: todayString(),
    location: '',
    amount: '',
    accountId: '',
    notes: '',
  })
  const [saving, setSaving] = useState(false)

  const totalPengeluaran = weddingEvents.reduce((sum, e) => sum + e.amount, 0)
  const jumlahAcara = weddingEvents.length
  const rataRata = jumlahAcara > 0 ? totalPengeluaran / jumlahAcara : 0
  const pengeluaranTahunIni = weddingEvents
    .filter((e) => new Date(e.eventDate).getFullYear() === currentYear)
    .reduce((sum, e) => sum + e.amount, 0)

  const recentEvents = [...weddingEvents]
    .sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime())
    .slice(0, 5)

  const getBadgeClass = (eventType: string) => eventTypeColors[eventType] || defaultBadge

  function openModal() {
    setForm({
      personName: '',
      eventType: 'Pernikahan',
      eventDate: todayString(),
      location: '',
      amount: '',
      accountId: accounts.length > 0 ? accounts[0].id : '',
      notes: '',
    })
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
  }

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.personName.trim() || !form.amount || !form.accountId) return
    setSaving(true)

    const amount = parseInt(form.amount, 10)
    const account = accounts.find((a) => a.id === form.accountId)
    if (!account) return

    const eventId = generateId()

    const weddingEvent = {
      id: eventId,
      personName: form.personName.trim(),
      eventType: form.eventType,
      eventDate: form.eventDate,
      location: form.location,
      amount,
      accountId: form.accountId,
      notes: form.notes || undefined,
    }

    const transaction = {
      id: generateId(),
      userId: '',
      accountId: form.accountId,
      category: 'Kondangan',
      description: `Kondangan - ${form.personName.trim()}`,
      amount,
      type: 'EXPENSE' as const,
      transactionDate: form.eventDate,
      notes: form.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    addWeddingEvent(weddingEvent)
    addTransaction(transaction)
    updateAccountBalance(form.accountId, account.balance - amount)

    setSaving(false)
    closeModal()
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Gift className="w-8 h-8 text-violet-500" />
            Kondangan
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Catat dan analisis pengeluaran sosial
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-1.5 nx-btn-primary-solid text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Kondangan
        </button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Pengeluaran
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalPengeluaran)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Jumlah Acara
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Hash className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {jumlahAcara}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Rata-rata per Acara
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(Math.round(rataRata))}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Tahun Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(pengeluaranTahunIni)}
          </p>
        </div>
      </motion.div>

      {/* Quick Links */}
      <motion.div variants={itemVariants}>
        <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4">
          Menu Cepat
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/kenangan"
            className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group"
          >
            <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">Kenangan</p>
            <p className="text-[10px] text-zinc-400 mt-0.5">Cerita di balik amplop</p>
          </Link>

          <Link
            href="/kalender"
            className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <Calendar className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">Kalender</p>
            <p className="text-[10px] text-zinc-400 mt-0.5">Jadwal acara sosial</p>
          </Link>

          <Link
            href="/harga-pertemanan"
            className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">Harga Pertemanan</p>
            <p className="text-[10px] text-zinc-400 mt-0.5">Ranking & statistik</p>
          </Link>

          <Link
            href="/statistik"
            className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-300 group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
              <BarChart3 className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">Statistik</p>
            <p className="text-[10px] text-zinc-400 mt-0.5">Analisis mendalam</p>
          </Link>
        </div>
      </motion.div>

      {/* Recent Events */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Gift className="w-4 h-4 text-violet-500" />
            Acara Terbaru
          </h3>
          <Link
            href="/kenangan"
            className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {recentEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-4 py-3 border border-zinc-100 dark:border-zinc-800/50"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 dark:text-zinc-500 flex-shrink-0">
                  <Gift className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                      {event.personName}
                    </p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${getBadgeClass(event.eventType)}`}>
                      {event.eventType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(event.eventDate)}
                    </span>
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {event.location}
                    </span>
                  </div>
                </div>
              </div>
              <span className="text-sm font-extrabold text-violet-600 dark:text-violet-400 flex-shrink-0 ml-3">
                {formatCurrency(event.amount)}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Add Kondangan Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={closeModal}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              className="bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-md shadow-2xl border border-zinc-200/50 dark:border-zinc-800/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 pt-6 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                    <Gift className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Tambah Kondangan</h3>
                    <p className="text-[10px] text-zinc-400">Catat pengeluaran sosial baru</p>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="px-6 pb-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Nama Orang
                  </label>
                  <input
                    type="text"
                    placeholder="Cth: Rian & Susi"
                    value={form.personName}
                    onChange={(e) => updateField('personName', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Jenis Acara
                  </label>
                  <select
                    value={form.eventType}
                    onChange={(e) => updateField('eventType', e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all appearance-none"
                  >
                    {eventTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={form.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <MapPinned className="w-3 h-3" />
                      Lokasi
                    </label>
                    <input
                      type="text"
                      placeholder="Cth: Jakarta"
                      value={form.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <Banknote className="w-3 h-3" />
                      Nominal Amplop
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      min={0}
                      value={form.amount}
                      onChange={(e) => updateField('amount', e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <Wallet className="w-3 h-3" />
                      Akun Pembayaran
                    </label>
                    <select
                      value={form.accountId}
                      onChange={(e) => updateField('accountId', e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all appearance-none"
                      required
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    Catatan
                    <span className="font-normal text-zinc-300 dark:text-zinc-600">(opsional)</span>
                  </label>
                  <textarea
                    placeholder="Cth: Teman Kantor"
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    rows={2}
                    className="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full nx-btn-primary-solid disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold py-3 rounded-xl transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {saving ? (
                    'Menyimpan...'
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Simpan Kondangan
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
