"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SocialEvent } from "@/types";
import { formatCurrency, formatDate } from "@/lib/formatter";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  DollarSign, 
  Clock,
  X,
  Sparkles
} from "lucide-react";

export default function KalenderView() {
  const events: SocialEvent[] = [];

  // Find the date of the latest event in events.json to initialize calendar view
  const getLatestEventDate = () => {
    if (events.length === 0) return new Date();
    const sorted = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return new Date(sorted[0].date);
  };

  const initialDate = getLatestEventDate();
  const [currentYear, setCurrentYear] = useState<number>(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(initialDate.getMonth()); // 0-indexed
  const [selectedDateEvents, setSelectedDateEvents] = useState<SocialEvent[]>([]);
  const [selectedDateString, setSelectedDateString] = useState<string>("");

  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const daysOfWeek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  // Helper: Get days in a month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Helper: Get the first day index of a month (0 = Sunday, 1 = Monday...)
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Helper: Format day to YYYY-MM-DD
  const formatDateString = (day: number) => {
    const mm = String(currentMonth + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${currentYear}-${mm}-${dd}`;
  };

  // Navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
    setSelectedDateEvents([]);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
    setSelectedDateEvents([]);
  };

  // Click handler for days
  const handleDayClick = (day: number) => {
    const dateStr = formatDateString(day);
    const dayEvents = events.filter(e => e.date === dateStr);
    setSelectedDateEvents(dayEvents);
    setSelectedDateString(dateStr);
  };

  // Generate blank leading cells
  const blanks = Array.from({ length: firstDayIndex }, (_, i) => (
    <div key={`blank-${i}`} className="h-12 sm:h-16 bg-zinc-50/20 dark:bg-zinc-900/10 opacity-30"></div>
  ));

  // Generate calendar days
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = formatDateString(dayNum);
    const dayEvents = events.filter(e => e.date === dateStr);
    const hasEvents = dayEvents.length > 0;
    const isSelected = selectedDateString === dateStr;

    // Sum total spent on this day
    const dayTotalAmount = dayEvents.reduce((sum, e) => sum + e.amount, 0);

    return (
      <button
        key={`day-${dayNum}`}
        onClick={() => handleDayClick(dayNum)}
        className={`h-12 sm:h-16 p-1 sm:p-2 border border-zinc-100 dark:border-zinc-900/40 relative flex flex-col justify-between items-start transition-theme group ${
          isSelected 
            ? "bg-violet-600/10 dark:bg-violet-950/30 border-violet-500/50" 
            : "hover:bg-zinc-100/50 dark:hover:bg-zinc-900/20 bg-white dark:bg-zinc-950"
        }`}
      >
        <span className={`text-[10px] sm:text-xs font-bold ${
          isSelected 
            ? "text-violet-600 dark:text-violet-400 font-extrabold" 
            : hasEvents 
              ? "text-zinc-900 dark:text-zinc-100" 
              : "text-zinc-400 dark:text-zinc-650"
        }`}>
          {dayNum}
        </span>

        {hasEvents && (
          <div className="w-full flex flex-col gap-0.5 mt-auto">
            {/* Visual Dot on very small viewports */}
            <div className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-500 self-center sm:hidden"></div>
            
            {/* Detailed mini bar on desktop */}
            <div className="hidden sm:block w-full text-[8px] font-black bg-gradient-to-r from-violet-500 to-indigo-500 text-white rounded px-1 py-0.5 truncate text-left shadow-sm">
              {dayEvents.length === 1 ? dayEvents[0].category : `${dayEvents.length} Acara`}
            </div>
            <div className="hidden sm:block w-full text-[7px] font-bold text-violet-600 dark:text-violet-400 text-left truncate">
              {formatCurrency(dayTotalAmount)}
            </div>
          </div>
        )}
      </button>
    );
  });

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <CalendarIcon className="w-8 h-8 text-violet-500" />
          Kalender Acara
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Visualisasi pengeluaran sosial dalam kalender bulanan. Klik tanggal yang ditandai untuk melihat rincian amplop dan ceritanya.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CALENDAR BLOCK */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 shadow-md border border-zinc-200/50 dark:border-zinc-800/80">
          
          {/* Calendar Month Selector Header */}
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-extrabold text-lg text-zinc-800 dark:text-zinc-100">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            
            <div className="flex gap-2">
              <button 
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 transition-colors"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 transition-colors"
                aria-label="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-0 border-b border-zinc-100 dark:border-zinc-900/60 pb-2 text-center">
            {daysOfWeek.map(day => (
              <span key={day} className="text-[10px] font-bold text-zinc-400 dark:text-zinc-550 uppercase">
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-0 border-l border-t border-zinc-100 dark:border-zinc-900/40 mt-1 rounded-xl overflow-hidden">
            {blanks}
            {days}
          </div>
        </div>

        {/* SIDE BAR DETAILS CONTAINER */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            Detail Acara
          </h3>

          <div className="h-full">
            <AnimatePresence mode="wait">
              {selectedDateEvents.length > 0 ? (
                <motion.div
                  key={selectedDateString}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center text-xs font-bold text-zinc-400 dark:text-zinc-500">
                    <span>{formatDate(selectedDateString)}</span>
                    <button 
                      onClick={() => setSelectedDateEvents([])}
                      className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {selectedDateEvents.map((e) => (
                      <div 
                        key={e.id}
                        className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-6 text-[var(--text-primary)] space-y-4 shadow-[var(--shadow-card)] relative overflow-hidden"
                      >
                        <div className="space-y-1 z-10 relative">
                          <span className="text-[10px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border)]">
                            {e.category}
                          </span>
                          <h4 className="text-lg font-semibold tracking-tight pt-1.5">{e.person}</h4>
                        </div>

                        <div className="space-y-3 pt-3 text-xs text-[var(--text-secondary)] z-10 relative border-t border-[var(--border)]">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[var(--text-tertiary)]" strokeWidth={1.75} />
                            <span>Lokasi: <b className="text-[var(--text-primary)]">{e.location}</b></span>
                          </div>

                          <div className="flex items-center gap-2 text-[var(--accent)]">
                            <DollarSign className="w-4 h-4" strokeWidth={1.75} />
                            <span className="font-semibold text-sm tabular-nums">
                              {formatCurrency(e.amount)}
                            </span>
                          </div>

                          {e.note && (
                            <div className="bg-[var(--surface-secondary)] border border-[var(--border)] p-3 rounded-[12px] mt-1">
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)] mb-1">Catatan cerita</p>
                              <p className="italic text-[var(--text-secondary)] leading-relaxed">&ldquo;{e.note}&rdquo;</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card rounded-3xl p-8 text-center text-zinc-400 dark:text-zinc-600 border border-dashed border-zinc-350 dark:border-zinc-800 flex flex-col items-center justify-center h-64 gap-2"
                >
                  <Clock className="w-8 h-8 text-zinc-300 dark:text-zinc-700" />
                  <p className="text-xs font-semibold">Pilih tanggal pada kalender untuk melihat rincian cerita sosial kamu.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}
