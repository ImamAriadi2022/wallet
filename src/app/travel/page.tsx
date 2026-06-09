"use client"

import { motion } from "framer-motion"
import { trips as tripsData, getTripProgress } from "@/data/trips"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import { Plane, MapPin, CalendarRange, Wallet, TrendingUp, PiggyBank } from "lucide-react"

const TravelPage = () => {
  const totalBudget = tripsData.reduce((sum, t) => sum + t.budget, 0)
  const totalSpent = tripsData.reduce((sum, t) => sum + t.spent, 0)
  const totalRemaining = totalBudget - totalSpent

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Plane className="w-8 h-8 text-violet-500" />
            Travel Budget
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola budget perjalanan
          </p>
        </div>
      </motion.div>

      {/* OVERALL STATS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Budget
            </span>
            <Wallet className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalBudget)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Terpakai
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSpent)}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Sisa
            </span>
            <PiggyBank className="w-4 h-4 text-amber-500" />
          </div>
          <p className={`text-2xl font-extrabold ${totalRemaining >= 0 ? "text-zinc-900 dark:text-white" : "text-red-600 dark:text-red-400"}`}>
            {formatCurrency(totalRemaining)}
          </p>
        </div>
      </motion.div>

      {/* TRIPS LIST */}
      <motion.div variants={itemVariants} className="space-y-4">
        {tripsData.map((trip) => {
          const progress = getTripProgress(trip)
          const remaining = trip.budget - trip.spent
          const remainingPercent = trip.budget > 0 ? (remaining / trip.budget) * 100 : 0

          return (
            <div
              key={trip.id}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {trip.name}
                    </h3>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" />
                        {trip.destination}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <CalendarRange className="w-3 h-3" />
                        {formatShortDate(trip.startDate)} - {formatShortDate(trip.endDate)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:text-right">
                  <div>
                    <span className="text-[10px] text-zinc-400">Budget</span>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(trip.budget)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400">Terpakai</span>
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(trip.spent)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400">Sisa</span>
                    <p className={`text-sm font-bold ${remaining >= 0 ? "text-zinc-900 dark:text-white" : "text-red-600 dark:text-red-400"}`}>
                      {formatCurrency(remaining)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Progress Budget</span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300">
                    {progress}% terpakai ({remainingPercent.toFixed(0)}% sisa)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${progress > 80 ? "bg-red-500" : progress > 50 ? "bg-amber-500" : "bg-emerald-500"}`}
                  />
                </div>
              </div>
            </div>
          )
        })}

        {tripsData.length === 0 && (
          <div className="glass-card rounded-2xl p-10 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 text-center">
            <Plane className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
            <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">Belum ada perjalanan</p>
            <p className="text-[10px] text-zinc-400 mt-1">Mulai rencanakan perjalanan pertamamu</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

export default TravelPage
