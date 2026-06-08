"use client";

import { motion } from "framer-motion";
import eventsData from "@/data/events.json";
import { SocialEvent } from "@/types";
import { getFriendshipMetrics } from "@/lib/analytics";
import { formatCurrency } from "@/lib/formatter";
import { 
  HeartHandshake, 
  Coins, 
  CalendarDays, 
  CalendarCheck,
  Building,
  Bookmark,
  Info
} from "lucide-react";

export default function HargaPertemananPage() {
  const events = eventsData as SocialEvent[];
  
  // Calculate metrics
  const { 
    totalSocialCost, 
    avgCostPerYear, 
    avgCostPerMonth, 
    categoryPercentages, 
    cityRankings 
  } = getFriendshipMetrics(events);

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
          <HeartHandshake className="w-8 h-8 text-amber-500" />
          Harga Pertemanan
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Analisis keuangan tentang investasi sosial yang kamu keluarkan untuk menjaga hubungan pertemanan, kekeluargaan, dan persaudaraan.
        </p>
      </div>

      {/* THREE CORE FINANCIAL METRIC CARDS (Luxury gold style) */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* TOTAL FRIENDSHIP COST */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-amber-600 to-amber-800 text-white p-6 shadow-xl shadow-amber-500/10 flex flex-col justify-between h-44 border border-amber-500/20 group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-8 -mt-8"></div>
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200">Investasi Hubungan Sosial</span>
            <Coins className="w-5 h-5 text-amber-200" />
          </div>
          <div>
            <h3 className="text-3xl font-extrabold tracking-tight text-white mb-1">
              {formatCurrency(totalSocialCost)}
            </h3>
            <p className="text-[10px] text-amber-100/80 font-medium">Total dana yang dialokasikan sejak 2024</p>
          </div>
        </div>

        {/* YEARLY AVERAGE */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Rata-rata per Tahun</span>
            <CalendarDays className="w-5 h-5 text-violet-500" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white mb-1">
              {formatCurrency(avgCostPerYear)}
            </h3>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">Pengeluaran rata-rata tahunan</p>
          </div>
        </div>

        {/* MONTHLY AVERAGE */}
        <div className="glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col justify-between h-44 hover:border-zinc-350 dark:hover:border-zinc-700 transition-theme">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Rata-rata per Bulan</span>
            <CalendarCheck className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white mb-1">
              {formatCurrency(avgCostPerMonth)}
            </h3>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">Biaya rata-rata bulanan</p>
          </div>
        </div>

      </motion.div>

      {/* DETAILED CATEGORY WEIGHTS & CITY COST RANKINGS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CATEGORY BREAKDOWN WITH PROGRESS BARS */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Bookmark className="w-4.5 h-4.5 text-violet-500" />
              Kontribusi Kategori Acara
            </h3>
            <p className="text-xs text-zinc-400 mt-1">Bobot presentasi keuangan berdasarkan jenis acara sosial.</p>
          </div>

          <div className="space-y-4">
            {categoryPercentages.map((item) => (
              <div key={item.category} className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {item.category} <span className="text-[10px] text-zinc-400 dark:text-zinc-550 font-normal">({item.count}x)</span>
                  </span>
                  <span className="text-zinc-900 dark:text-zinc-100 font-bold">
                    {formatCurrency(item.amount)} <span className="text-[10px] text-violet-500 font-black">({item.percentage.toFixed(1)}%)</span>
                  </span>
                </div>
                
                {/* Custom Progress Bar */}
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CITY RANKINGS WITH WEIGHTS */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Building className="w-4.5 h-4.5 text-amber-500" />
              Peringkat Kota Pengeluaran
            </h3>
            <p className="text-xs text-zinc-400 mt-1">Ranking kota berdasarkan akumulasi dana amplop yang dihabiskan.</p>
          </div>

          <div className="space-y-4">
            {cityRankings.map((item, index) => (
              <div key={item.city} className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    <span className="font-bold text-zinc-400 dark:text-zinc-600 mr-1.5">{index + 1}.</span>
                    {item.city} <span className="text-[10px] text-zinc-400 dark:text-zinc-550 font-normal">({item.count}x)</span>
                  </span>
                  <span className="text-zinc-900 dark:text-zinc-100 font-bold">
                    {formatCurrency(item.amount)} <span className="text-[10px] text-amber-500 font-black">({item.percentage.toFixed(1)}%)</span>
                  </span>
                </div>

                {/* Progress Bar (Gold gradient) */}
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>

      {/* PHILOSOPHY FOOTER NOTE (Notion style) */}
      <motion.div 
        variants={itemVariants} 
        className="bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 rounded-3xl p-6 flex gap-4 items-start"
      >
        <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-amber-800 dark:text-amber-300">Filosofi Harga Pertemanan</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Meskipun disebut &ldquo;Harga Pertemanan&rdquo;, angka-angka di atas bukanlah biaya murni melainkan catatan ketulusan dan investasi sosial yang kamu tanamkan. Uang yang dikeluarkan dalam bentuk amplop kondangan adalah simbol support finansial bagi kerabat di hari bahagianya, yang menjaga kehangatan silaturahmi di kehidupan sosial yang sesungguhnya.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
