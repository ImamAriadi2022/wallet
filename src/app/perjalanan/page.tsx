"use client";

import { motion } from "framer-motion";
import eventsData from "@/data/events.json";
import { SocialEvent } from "@/types";
import { formatCurrency } from "@/lib/formatter";
import { Calendar, Milestone, Award, MapPin } from "lucide-react";

interface YearGroup {
  year: string;
  totalAmount: number;
  count: number;
  categories: Record<string, number>;
  topEvent: SocialEvent | null;
  locations: Set<string>;
}

export default function PerjalananSosial() {
  const events = eventsData as SocialEvent[];

  // Group events by year
  const groups: Record<string, YearGroup> = {};

  events.forEach((e) => {
    const year = e.date.split("-")[0];
    if (!groups[year]) {
      groups[year] = {
        year,
        totalAmount: 0,
        count: 0,
        categories: {},
        topEvent: null,
        locations: new Set<string>(),
      };
    }

    const group = groups[year];
    group.totalAmount += e.amount;
    group.count += 1;
    group.categories[e.category] = (group.categories[e.category] || 0) + 1;
    group.locations.add(e.location);

    if (!group.topEvent || e.amount > group.topEvent.amount) {
      group.topEvent = e;
    }
  });

  // Sort years descending
  const sortedYears = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { x: -30, opacity: 0 },
    show: { x: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 80 } }
  };

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Milestone className="w-8 h-8 text-violet-500" />
          Perjalanan Sosial
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Riwayat perjalanan kehidupan sosialmu tahun demi tahun. Setiap tahun menyimpan memori pertemuan dan bantuan finansial yang berharga.
        </p>
      </div>

      {/* TIMELINE */}
      {sortedYears.length === 0 ? (
        <div className="text-center py-20 text-zinc-400">
          Belum ada data perjalanan sosial.
        </div>
      ) : (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 md:ml-8 pl-8 md:pl-12 space-y-12"
        >
          {sortedYears.map((year, index) => {
            const group = groups[year];
            const categoriesList = Object.entries(group.categories).sort((a, b) => b[1] - a[1]);
            const uniqueCities = Array.from(group.locations).join(", ");

            return (
              <motion.div 
                key={year} 
                variants={itemVariants}
                className="relative"
              >
                {/* Timeline node icon */}
                <div className={`absolute -left-[53px] md:-left-[69px] w-10 h-10 rounded-full flex items-center justify-center border-4 border-zinc-50 dark:border-zinc-950 font-extrabold text-sm shadow-md transition-colors duration-300 ${
                  index === 0 
                    ? "bg-violet-600 text-white" 
                    : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}>
                  {year}
                </div>

                {/* Main Card */}
                <div className="glass-card rounded-3xl p-6 md:p-8 shadow-md hover:border-zinc-300 dark:hover:border-zinc-800 hover:-translate-y-1 transition-all duration-300 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Summary */}
                  <div className="space-y-4 lg:border-r lg:border-zinc-100 dark:lg:border-zinc-900 lg:pr-6">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">
                        Ringkasan Tahun
                      </span>
                      <h3 className="text-4xl font-black text-zinc-900 dark:text-white mt-1">
                        {year}
                      </h3>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-400 uppercase font-semibold">Total Uang Keluar</p>
                      <p className="text-2xl font-black text-violet-600 dark:text-violet-400">
                        {formatCurrency(group.totalAmount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <Calendar className="w-4 h-4 text-zinc-400" />
                      <span>Menghadiri <b>{group.count}</b> acara sepanjang tahun</span>
                    </div>
                  </div>

                  {/* Middle Column: Categories Breakdown */}
                  <div className="space-y-4 lg:border-r lg:border-zinc-100 dark:lg:border-zinc-900 lg:pr-6">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">
                      Rincian Acara
                    </span>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {categoriesList.map(([cat, count]) => (
                        <div 
                          key={cat}
                          className="bg-zinc-100/50 dark:bg-zinc-900/50 border border-zinc-200/20 dark:border-zinc-800/40 rounded-2xl p-3 flex flex-col justify-between"
                        >
                          <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-300">{cat}</span>
                          <span className="text-xl font-extrabold text-zinc-900 dark:text-white mt-1">
                            {count} <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500">Kali</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Highlights & Top Event */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 dark:text-zinc-500">
                        Highlight Terbesar
                      </span>
                      
                      {group.topEvent && (
                        <div className="mt-3 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 rounded-2xl p-4 space-y-2 relative overflow-hidden group">
                          <div className="absolute top-2 right-2 text-amber-500 dark:text-amber-400">
                            <Award className="w-5 h-5 animate-pulse" />
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] uppercase font-bold text-amber-600 dark:text-amber-400">
                              Amplop Terbesar
                            </span>
                            <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                              {group.topEvent.person}
                            </h4>
                          </div>
                          <div className="flex justify-between items-baseline pt-1">
                            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                              {group.topEvent.category}
                            </span>
                            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                              {formatCurrency(group.topEvent.amount)}
                            </span>
                          </div>
                          {group.topEvent.note && (
                            <p className="text-[10px] italic text-zinc-400 dark:text-zinc-500 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-2 mt-2">
                              &ldquo;{group.topEvent.note}&rdquo;
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 dark:text-zinc-500">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate" title={uniqueCities}>Lokasi: {uniqueCities}</span>
                    </div>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
