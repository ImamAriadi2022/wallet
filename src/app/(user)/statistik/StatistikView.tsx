"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SocialEvent } from "@/types";
import { 
  getSpendingByYear, 
  getSpendingByCategory, 
  getSpendingByMonth, 
  getTopEvents 
} from "@/lib/statistics";
import { formatCurrency } from "@/lib/formatter";
import { 
  BarChart3, 
  LineChart as LineIcon, 
  PieChart as PieIcon, 
  Award, 
  MapPin, 
  TrendingUp,
  CalendarDays
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function StatistikView() {
  const events: SocialEvent[] = [];
  const [mounted, setMounted] = useState(false);
  
  // Available years in dataset
  const years = Array.from(new Set(events.map(e => e.date.split("-")[0]))).sort().reverse();
  const [selectedYear, setSelectedYear] = useState<string>(years[0] || "2026");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate statistics
  const annualSpendingData = getSpendingByYear(events);
  const categorySpendingData = getSpendingByCategory(events);
  const monthlySpendingData = getSpendingByMonth(events, parseInt(selectedYear, 10));
  const top10Events = getTopEvents(events, 10);

  // Palette colors for Pie chart
  const COLORS = ["#7c3aed", "#2563eb", "#db2777", "#059669", "#d97706", "#4b5563"];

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

  interface TooltipPayloadItem {
    name: string;
    value: number;
    color?: string;
  }

  interface CustomTooltipProps {
    active?: boolean;
    payload?: TooltipPayloadItem[];
    label?: string;
    formatter?: (value: number) => string;
  }

  // Custom Glassmorphism Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label, formatter }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950/90 dark:bg-zinc-900/95 border border-zinc-800 text-white p-3 rounded-xl shadow-xl backdrop-blur-md text-xs space-y-1">
          <p className="font-bold text-zinc-300">{label}</p>
          {payload.map((p) => (
            <p key={p.name} style={{ color: p.color || "#a78bfa" }} className="font-semibold">
              {p.name}: {formatter ? formatter(p.value) : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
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
          <BarChart3 className="w-8 h-8 text-violet-500" />
          Statistik & Grafik
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Visualisasi data pengeluaran sosial. Pantau tren bulanan, kategori teratas, dan pertumbuhan tahunan hubungan sosialmu.
        </p>
      </div>

      {/* CHART ROW 1: YEARLY GROWTH (BAR) & CATEGORY SPLIT (PIE) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BAR CHART: PENGELUARAN TAHUNAN */}
        <motion.div variants={itemVariants} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <h3 className="text-[16px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            Grafik Tahunan (Bar)
          </h3>
          
          <div className="h-72 w-full flex items-center justify-center">
            {!mounted ? (
              <div className="text-zinc-400 text-xs">Memuat Grafik...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={annualSpendingData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <XAxis dataKey="year" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis 
                    stroke="#71717a" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => `Rp${val / 1000000}M`}
                  />
                  <Tooltip content={<CustomTooltip formatter={formatCurrency} />} cursor={{ fill: "rgba(124, 58, 237, 0.05)", radius: 12 }} />
                  <Bar 
                    dataKey="amount" 
                    name="Pengeluaran" 
                    fill="url(#barGradient)" 
                    radius={[10, 10, 0, 0]}
                  >
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* PIE CHART: PENGELUARAN KATEGORI */}
        <motion.div variants={itemVariants} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
          <h3 className="text-[16px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            Grafik per Kategori (Pie)
          </h3>
          
          <div className="h-72 w-full flex flex-col md:flex-row items-center justify-center gap-4">
            {!mounted ? (
              <div className="text-zinc-400 text-xs">Memuat Grafik...</div>
            ) : (
              <>
                <div className="w-full md:w-3/5 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                      <Pie
                        data={categorySpendingData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        nameKey="name"
                      >
                        {categorySpendingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Legend list */}
                <div className="w-full md:w-2/5 flex flex-col gap-2 justify-center pl-2">
                  {categorySpendingData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      ></div>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate" title={entry.name}>
                        {entry.name}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-500 ml-auto font-mono">
                        ({entry.count}x)
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* CHART ROW 2: MONTHLY TREND (LINE) WITH YEAR PICKER */}
      <motion.div variants={itemVariants} className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <h3 className="text-[16px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <LineIcon className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
            Grafik Bulanan ({selectedYear})
          </h3>
          
          {/* Year selector dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="year-select" className="text-[12px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5 whitespace-nowrap">
              <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.75} />
              Pilih Tahun:
            </label>
            <select
              id="year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="nx-select w-auto min-w-[92px] py-1.5 px-3 text-[13px] font-medium tabular-nums cursor-pointer"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-72 w-full flex items-center justify-center">
          {!mounted ? (
            <div className="text-zinc-400 text-xs">Memuat Grafik...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySpendingData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.04)" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => val === 0 ? "0" : `Rp${val / 1000}k`}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  name="Pengeluaran" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  activeDot={{ r: 6 }} 
                  dot={{ stroke: "#a78bfa", strokeWidth: 2, r: 3, fill: "#09090b" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* TOP 10 LARGEST ENVELOPES */}
      <motion.div variants={itemVariants} className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          Top 10 Amplop Terbesar
        </h3>

        <div className="glass-card rounded-3xl overflow-hidden shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-900 text-zinc-400 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-950/20">
                  <th className="py-4 px-6 text-center w-12">#</th>
                  <th className="py-4 px-6">Nama / Acara</th>
                  <th className="py-4 px-6">Kategori</th>
                  <th className="py-4 px-6">Lokasi</th>
                  <th className="py-4 px-6 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-sm">
                {top10Events.map((e, index) => (
                  <tr 
                    key={e.id}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-colors"
                  >
                    <td className="py-4 px-6 text-center font-black text-zinc-400 dark:text-zinc-600">
                      {index + 1}
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200">{e.person}</p>
                        {e.note && <p className="text-[10px] text-zinc-400 dark:text-zinc-500">&ldquo;{e.note}&rdquo;</p>}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-800/80">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                        {e.location}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-extrabold text-violet-600 dark:text-violet-400">
                      {formatCurrency(e.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
