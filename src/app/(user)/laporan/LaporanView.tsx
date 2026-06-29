"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency } from "@/lib/formatter"
import {
  BarChart3, PieChart as PieIcon, TrendingUp, CalendarDays
} from "lucide-react"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from "recharts"

const COLORS = ["#7c3aed", "#2563eb", "#db2777", "#059669", "#d97706", "#4b5563", "#0891b2", "#be123c"]

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agt", "Sep", "Okt", "Nov", "Des"
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } }
}

interface TooltipPayloadItem {
  name: string
  value: number
  color?: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadItem[]
  label?: string
  formatter?: (value: number) => string
}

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
    )
  }
  return null
}

export default function LaporanView() {
  const { transactions } = useApp()
  const [mounted, setMounted] = useState(false)

  console.log('[LAPORAN] Page mounted', { transactionsCount: transactions?.length })

  if (typeof console !== 'undefined') {
    const yearsSet = new Set<string>()
    transactions?.forEach(t => {
      if (!t || !t.transactionDate) {
        console.log('[LAPORAN] Transaction missing date in years extraction', { id: t?.id })
        return
      }
      const parts = t.transactionDate.split('-')
      if (parts[0]) yearsSet.add(parts[0])
    })
    const years = Array.from(yearsSet).sort().reverse()
    console.log('[LAPORAN] Years extracted', { years, count: years.length })
  }

  const years = Array.from(new Set(transactions.map(t => {
    if (!t || !t.transactionDate) {
      console.log('[LAPORAN] Transaction missing date in years map', { id: t?.id })
      return '2026'
    }
    return t.transactionDate.split("-")[0]
  }))).sort().reverse()
  const [selectedYear, setSelectedYear] = useState(years[0] || "2026")

  useEffect(() => {
    setMounted(true)
  }, [])

  // Monthly income vs expense for bar chart
  console.log('[LAPORAN] Building monthlyData', { selectedYear, totalTransactions: transactions.length })
  const monthlyData = MONTHS.map((month, idx) => {
    const m = idx + 1
    const mStr = String(m).padStart(2, "0")
    const prefix = `${selectedYear}-${mStr}`
    const income = transactions
      .filter(t => {
        if (!t || !t.transactionDate) { console.log('[LAPORAN] Transaction missing date in income filter', { id: t?.id }); return false }
        return t.type === "INCOME" && t.transactionDate.startsWith(prefix)
      })
      .reduce((sum, t) => sum + (t?.amount || 0), 0)
    const expense = transactions
      .filter(t => {
        if (!t || !t.transactionDate) return false
        return t.type === "EXPENSE" && t.transactionDate.startsWith(prefix)
      })
      .reduce((sum, t) => sum + (t?.amount || 0), 0)
    return { month, income, expense }
  }).filter(d => d.income > 0 || d.expense > 0)

  // Category breakdown for pie chart (expense)
  console.log('[LAPORAN] Processing category breakdown')
  const expenseTransactions = transactions.filter(t => {
    if (!t) { console.log('[LAPORAN] Undefined transaction in expense filter'); return false }
    return t.type === "EXPENSE"
  })
  const categoryMap = new Map<string, number>()
  expenseTransactions.forEach(t => {
    if (!t) return
    const cat = t.category || "Lainnya"
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + (t.amount || 0))
  })
  const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }))
  console.log('[LAPORAN] Category data', { entries: categoryData.length, categories: categoryData.map(c => c.name) })

  // Monthly income trend for line chart
  console.log('[LAPORAN] Building incomeTrendData')
  const incomeTrendData = MONTHS.map((month, idx) => {
    const m = idx + 1
    const prefix = `${selectedYear}-${String(m).padStart(2, "0")}`
    const total = transactions
      .filter(t => {
        if (!t || !t.transactionDate) return false
        return t.type === "INCOME" && t.transactionDate.startsWith(prefix)
      })
      .reduce((sum, t) => sum + (t?.amount || 0), 0)
    return { month, income: total }
  }).filter(d => d.income > 0)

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
          Laporan Keuangan
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Analisis pemasukan dan pengeluaran keuanganmu secara visual
        </p>
      </div>

      {/* BAR CHART: PEMASUKAN VS PENGELUARAN */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-md space-y-4">
        <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-violet-500" />
          Pemasukan vs Pengeluaran ({selectedYear})
        </h3>
        <div className="h-72 w-full flex items-center justify-center">
          {!mounted ? (
            <div className="text-zinc-400 text-xs">Memuat Grafik...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => val === 0 ? "0" : `Rp${val / 1000}k`}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} cursor={{ fill: "rgba(124, 58, 237, 0.05)", radius: 12 }} />
                <Bar dataKey="income" name="Pemasukan" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* ROW 2: PIE CHART & LINE CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* PIE CHART: KATEGORI PENGELUARAN */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-md space-y-4">
          <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-violet-500" />
            Kategori Pengeluaran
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
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        nameKey="name"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full md:w-2/5 flex flex-col gap-2 justify-center pl-2">
                  {categoryData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate" title={entry.name}>
                        {entry.name}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-500 ml-auto font-mono">
                        {formatCurrency(entry.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* LINE CHART: TREND PEMASUKAN */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-500" />
              Trend Pemasukan
            </h3>
            <div className="flex items-center gap-2">
              <label htmlFor="year-select" className="text-xs font-bold text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5" />
                Tahun
              </label>
              <select
                id="year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-violet-500 shadow-sm cursor-pointer"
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
                <LineChart data={incomeTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.04)" />
                  <XAxis dataKey="month" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  tickFormatter={(val) => val === 0 ? "0" : val < 0 ? `-Rp${Math.abs(val) / 1000}k` : `Rp${val / 1000}k`}
                  />
                  <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                  <Line
                    type="monotone"
                    dataKey="income"
                    name="Pemasukan"
                    stroke="#10b981"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                    dot={{ stroke: "#34d399", strokeWidth: 2, r: 3, fill: "#09090b" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
