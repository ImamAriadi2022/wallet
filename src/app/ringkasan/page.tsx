"use client";

import { motion } from "framer-motion";
import eventsData from "@/data/events.json";
import { SocialEvent } from "@/types";
import { getFriendshipMetrics } from "@/lib/analytics";
import { formatCurrency } from "@/lib/formatter";
import { 
  Users, 
  Mail, 
  Coins, 
  TrendingUp, 
  UserCheck, 
  ShieldAlert
} from "lucide-react";

export default function RingkasanPage() {
  const events = eventsData as SocialEvent[];
  
  // Calculate metrics
  const { totalSocialCost, avgCostPerMonth } = getFriendshipMetrics(events);
  const totalEnvelopes = events.length;

  // Calculate unique social contacts
  const uniqueContacts = Array.from(new Set(events.map(e => e.person))).sort((a, b) => a.localeCompare(b));
  const totalRelations = uniqueContacts.length;

  // Projection based on monthly average
  const estimatedYearSpent = avgCostPerMonth * 12;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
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
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Users className="w-8 h-8 text-violet-500" />
          Ringkasan Hubungan Sosial
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Tinjauan makro perjalanan sosialmu. Analisis total relasi yang telah kamu bina dan estimasi komitmen finansial tahunan.
        </p>
      </div>

      {/* 4 CORE METRIC CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* TOTAL RELATIONS */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme">
          <div>
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-3">
              <UserCheck className="w-4 h-4" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">Total Hubungan Sosial</p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">
              {totalRelations} <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500">Orang</span>
            </h3>
          </div>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Individu/pasangan penerima amplop</p>
        </div>

        {/* TOTAL ENVELOPES */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme">
          <div>
            <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 flex items-center justify-center mb-3">
              <Mail className="w-4 h-4" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">Total Amplop</p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">
              {totalEnvelopes} <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500">Acara</span>
            </h3>
          </div>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Keseluruhan undangan yang dihadiri</p>
        </div>

        {/* TOTAL SOCIAL COST */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme">
          <div>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <Coins className="w-4 h-4" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">Total Uang Sosial</p>
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white mt-1.5 truncate" title={formatCurrency(totalSocialCost)}>
              {formatCurrency(totalSocialCost)}
            </h3>
          </div>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Akumulasi pengeluaran keseluruhan</p>
        </div>

        {/* ESTIMATION YEARLY */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme bg-gradient-to-br from-violet-500/5 to-transparent">
          <div>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">Estimasi Tahun Ini</p>
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white mt-1.5 truncate" title={formatCurrency(estimatedYearSpent)}>
              {formatCurrency(estimatedYearSpent)}
            </h3>
          </div>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Dihitung dari rata-rata pengeluaran bulanan</p>
        </div>

      </motion.div>

      {/* SOCIAL PROJECTIONS EXPLANATION & CONTACTS LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* PROJECTION CARD */}
        <motion.div variants={itemVariants} className="lg:col-span-1 glass-card rounded-3xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 space-y-4">
          <h4 className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <ShieldAlert className="w-4.5 h-4.5 text-amber-500" />
            Kalkulasi Estimasi
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Estimasi tahunan dihitung dengan mengukur rata-rata pengeluaran bulanan kamu dari seluruh rentang waktu transaksi aktif, kemudian dikalikan 12 bulan.
          </p>
          <div className="bg-zinc-100 dark:bg-zinc-900/40 border border-zinc-200/20 dark:border-zinc-800/60 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">Rata-rata Bulanan</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(avgCostPerMonth)}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">Pengali (Bulan)</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">12 Bulan</span>
            </div>
            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-2 flex justify-between items-center text-xs font-black text-violet-600 dark:text-violet-400">
              <span>Estimasi Tahunan</span>
              <span>{formatCurrency(estimatedYearSpent)}</span>
            </div>
          </div>
        </motion.div>

        {/* DIRECTORY OF RELATIONSHIPS */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-card rounded-3xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 space-y-4">
          <h4 className="font-bold text-zinc-800 dark:text-zinc-200">
            Daftar Hubungan Sosial ({totalRelations} Kontak)
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Daftar seluruh kerabat, kolega, atau keluarga yang tercatat pernah berinteraksi secara finansial sosial denganmu.
          </p>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-2">
            {uniqueContacts.map((contact, index) => (
              <div 
                key={contact}
                className="bg-zinc-100/30 dark:bg-zinc-900/20 border border-zinc-200/20 dark:border-zinc-800/40 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-350 truncate hover:border-zinc-350 dark:hover:border-zinc-700 transition-colors"
                title={contact}
              >
                <span className="text-zinc-400 dark:text-zinc-650 font-bold mr-1.5">{index + 1}.</span>
                {contact}
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
}
