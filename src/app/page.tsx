"use client";

import { motion } from "framer-motion";
import eventsData from "@/data/events.json";
import { SocialEvent } from "@/types";
import { 
  getTotalSpending, 
  getTotalEvents, 
  getAverageSpending, 
  getYearSpending, 
  getMonthSpending 
} from "@/lib/statistics";
import { generateInsights } from "@/lib/analytics";
import { formatCurrency, formatDate } from "@/lib/formatter";
import { 
  Wallet, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  PiggyBank, 
  ChevronRight,
  ArrowUpRight,
  MapPin,
  Clock
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const events = eventsData as SocialEvent[];
  
  // Dynamic local date context (2026)
  const currentYear = 2026; // Match system context year
  const currentMonth = 6; // June (Month 6)
  const indonesianMonths = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const totalSpent = getTotalSpending(events);
  const totalEvents = getTotalEvents(events);
  const avgEnvelope = getAverageSpending(events);
  const yearSpent = getYearSpending(events, currentYear);
  const monthSpent = getMonthSpending(events, currentYear, currentMonth);

  const insights = generateInsights(events);

  // Take the 3 most recent events
  const recentEvents = [...events]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-10"
    >
      {/* HEADER SECTION */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Jurnal Kondangan Imam
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1.5 text-sm">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Setiap amplop punya cerita.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
          <Clock className="w-3.5 h-3.5" />
          <span>Update Terakhir: Juni 2026</span>
        </div>
      </motion.div>

      {/* STATS CARDS (Apple Wallet / Premium Grid style) */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* TOTAL SPENT - Styled like a premium credit card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-indigo-800 text-white p-6 shadow-xl shadow-violet-500/10 flex flex-col justify-between h-48 border border-violet-500/20 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-8 -mt-8 group-hover:bg-white/20 transition-all duration-500"></div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-200">Total Uang Sosial</span>
            <Wallet className="w-5 h-5 text-violet-200" />
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-white mb-1">
              {formatCurrency(totalSpent)}
            </h3>
            <p className="text-[11px] text-violet-100/80 font-medium">Akumulasi pengeluaran sosial sejak 2024</p>
          </div>
        </div>

        {/* YEAR SPENDING */}
        <div className="glass-card rounded-3xl p-6 shadow-md flex flex-col justify-between h-48 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-theme">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Pengeluaran Tahun Ini ({currentYear})</span>
            <TrendingUp className="w-5 h-5 text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-1">
              {formatCurrency(yearSpent)}
            </h3>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Total dana kondangan sepanjang 2026</p>
          </div>
        </div>

        {/* MONTH SPENDING */}
        <div className="glass-card rounded-3xl p-6 shadow-md flex flex-col justify-between h-48 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-theme">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Bulan Ini ({indonesianMonths[currentMonth - 1]})</span>
            <Calendar className="w-5 h-5 text-pink-500 dark:text-pink-400" />
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-1">
              {formatCurrency(monthSpent)}
            </h3>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
              {monthSpent > 0 ? "Akumulasi pengeluaran bulan ini" : "Belum ada acara sosial bulan ini"}
            </p>
          </div>
        </div>

        {/* TOTAL EVENTS */}
        <div className="glass-card rounded-3xl p-6 shadow-md flex flex-col justify-between h-44 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-theme">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Jumlah Acara Dihadiri</p>
            <h3 className="text-4xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 mt-2">
              {totalEvents} <span className="text-lg font-bold text-zinc-400 dark:text-zinc-500">Acara</span>
            </h3>
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Meliputi pernikahan, wisuda, khitanan, dll.</p>
        </div>

        {/* AVERAGE SPENT */}
        <div className="glass-card rounded-3xl p-6 shadow-md flex flex-col justify-between h-44 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-theme">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Rata-Rata per Amplop</p>
            <h3 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-zinc-50 mt-2">
              {formatCurrency(avgEnvelope)}
            </h3>
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">Rata-rata pengeluaran sekali undangan</p>
        </div>

        {/* FRIENDSHIP STATUS SUMMARY */}
        <div className="relative overflow-hidden rounded-3xl bg-zinc-900 text-white p-6 shadow-lg flex flex-col justify-between h-44 dark:bg-zinc-900/40 dark:border dark:border-zinc-800">
          <div className="flex justify-between items-start z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Harga Pertemanan</span>
            <PiggyBank className="w-5 h-5 text-amber-400" />
          </div>
          <div className="z-10">
            <p className="text-xs text-zinc-300 mb-2">Lihat analisis finansial lengkap untuk mempertahankan koneksi sosialmu.</p>
            <Link 
              href="/harga-pertemanan"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
            >
              <span>Analisis Harga Pertemanan</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </motion.div>

      {/* INSIGHT OTOMATIS & RECENT MEMORIES */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* AUTOMATIC INSIGHTS */}
        <motion.div variants={itemVariants} className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-500" />
              Insight Hubungan Sosial
            </h3>
            <span className="text-[10px] bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              Otomatis
            </span>
          </div>

          <div className="glass-card rounded-3xl p-6 shadow-sm divide-y divide-zinc-100 dark:divide-zinc-900">
            {insights.map((insight, idx) => (
              <div key={insight.id} className={`py-4 ${idx === 0 ? "pt-0" : ""} ${idx === insights.length - 1 ? "pb-0" : ""}`}>
                <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-1 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    insight.type === "success" ? "bg-emerald-500" :
                    insight.type === "warning" ? "bg-amber-500" :
                    insight.type === "primary" ? "bg-violet-500" : "bg-sky-500"
                  }`}></span>
                  {insight.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 pl-4 leading-relaxed">
                  {insight.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* RECENT EVENTS */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Kenangan Terbaru
            </h3>
            <Link 
              href="/kenangan"
              className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-0.5"
            >
              <span>Semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {recentEvents.map((e) => (
              <div 
                key={e.id}
                className="glass-card rounded-2xl p-4 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-850 hover:translate-x-1 transition-all duration-300 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-800/80">
                      {e.category}
                    </span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {e.location}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-150">
                    {e.person}
                  </h4>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {formatDate(e.date)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-violet-600 dark:text-violet-400">
                    {formatCurrency(e.amount)}
                  </span>
                  {e.note && (
                    <p className="text-[9px] text-zinc-400 dark:text-zinc-500 max-w-[120px] truncate" title={e.note}>
                      &ldquo;{e.note}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
