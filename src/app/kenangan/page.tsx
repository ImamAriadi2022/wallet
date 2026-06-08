"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import eventsData from "@/data/events.json";
import { SocialEvent } from "@/types";
import { formatCurrency, formatDate } from "@/lib/formatter";
import { 
  Sparkles, 
  Search, 
  MapPin, 
  MessageSquare,
  Calendar,
  Frown
} from "lucide-react";

export default function KenanganPage() {
  const events = eventsData as SocialEvent[];
  
  // Sort events chronologically (latest first)
  const sortedEvents = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  // Get unique categories for filtering
  const categories = ["Semua", ...Array.from(new Set(events.map((e) => e.category)))];

  // Filtering logic
  const filteredEvents = sortedEvents.filter((e) => {
    const matchesSearch = 
      e.person.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.note && e.note.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "Semua" || e.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-8 h-8 text-violet-500" />
          Kenangan Sosial
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Jelajahi seluruh cerita di balik amplop yang kamu berikan. Cari sahabat lamamu atau filter berdasarkan jenis acara.
        </p>
      </div>

      {/* FILTER & SEARCH CONTROLS */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Cari orang, kota, atau cerita..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-violet-500 shadow-sm"
          />
        </div>

        {/* Category Pills */}
        <div className="w-full md:w-auto flex gap-1.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/10"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* TIMELINE FEED */}
      <div className="relative pl-0 sm:pl-8 sm:border-l sm:border-zinc-200 dark:sm:border-zinc-800 space-y-8">
        <AnimatePresence mode="popLayout">
          {filteredEvents.length > 0 ? (
            filteredEvents.map((e) => (
              <motion.div
                key={e.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="relative"
              >
                {/* Visual node on timeline */}
                <div className="hidden sm:block absolute -left-[45px] w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-900 border-4 border-zinc-50 dark:border-zinc-950 flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <Calendar className="w-3.5 h-3.5" />
                </div>

                {/* Event Card */}
                <div className="glass-card rounded-3xl p-6 shadow-md hover:shadow-lg hover:border-zinc-300 dark:hover:border-zinc-850 transition-all duration-300 flex flex-col md:flex-row justify-between gap-6">
                  
                  {/* Left block: Details */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-800/80">
                        {e.category}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1 font-semibold">
                        <Calendar className="w-3 h-3" />
                        {formatDate(e.date)}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {e.location}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                      {e.person}
                    </h3>

                    {e.note && (
                      <div className="bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-850 rounded-2xl p-4 flex gap-3 items-start">
                        <MessageSquare className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                        <p className="text-xs italic text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          &ldquo;{e.note}&rdquo;
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right block: Amount */}
                  <div className="flex md:flex-col items-baseline md:items-end justify-between md:justify-center border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-900 pt-4 md:pt-0 md:pl-6 min-w-[150px]">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 md:mb-1">
                      Nominal Amplop
                    </span>
                    <span className="text-2xl font-black text-violet-600 dark:text-violet-400">
                      {formatCurrency(e.amount)}
                    </span>
                  </div>

                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 text-zinc-400 dark:text-zinc-600 flex flex-col items-center justify-center gap-3"
            >
              <Frown className="w-10 h-10 text-zinc-300 dark:text-zinc-700" />
              <div>
                <p className="font-bold text-sm">Tidak Ada Hasil Ditemukan</p>
                <p className="text-xs">Coba sesuaikan kata kunci pencarian atau kategori filter kamu.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
