'use client'

import { motion } from 'framer-motion'
import { weddingEvents } from '@/data/wedding-events'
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

const eventTypeColors: Record<string, string> = {
  Pernikahan: 'bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 border-pink-200/50 dark:border-pink-800/80',
  Khitanan: 'bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border-sky-200/50 dark:border-sky-800/80',
  Syukuran: 'bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/80',
  Wisuda: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-800/80',
  'Ulang Tahun': 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/80',
}

const defaultBadge = 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200/50 dark:border-zinc-800/80'

export default function KondanganPage() {
  const currentYear = new Date().getFullYear()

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Gift className="w-8 h-8 text-violet-500" />
          Kondangan
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
          Catat dan analisis pengeluaran sosial (amplop)
        </p>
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
    </motion.div>
  )
}
