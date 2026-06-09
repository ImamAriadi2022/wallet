"use client"

import { motion } from "framer-motion"
import { goals } from "@/data/goals"
import { formatCurrency, formatDate } from "@/lib/formatter"
import { Heart, Monitor, Plane, Bike, Shield, Target, Calendar } from "lucide-react"

const iconMap: Record<string, React.ElementType> = {
  heart: Heart,
  monitor: Monitor,
  plane: Plane,
  bike: Bike,
  shield: Shield,
}

const GoalsPage = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
  }

  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0)
  const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0)
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants}>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Target className="w-8 h-8 text-violet-500" />
          Financial Goals
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
          Lacak tujuan keuanganmu
        </p>
      </motion.div>

      {/* OVERALL PROGRESS */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Progress Keseluruhan
            </span>
            <p className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">
              {formatCurrency(totalCurrent)} / {formatCurrency(totalTarget)}
            </p>
          </div>
          <span className="text-2xl font-black text-violet-600 dark:text-violet-400">
            {overallProgress.toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(overallProgress, 100)}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
          />
        </div>
      </motion.div>

      {/* GOALS GRID */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map((goal) => {
          const IconComponent = goal.icon ? iconMap[goal.icon] : Target
          const progress = (goal.currentAmount / goal.targetAmount) * 100
          const remaining = goal.targetAmount - goal.currentAmount

          return (
            <div
              key={goal.id}
              className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 flex flex-col"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${goal.color || "#7c3aed"}20`, color: goal.color || "#7c3aed" }}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-zinc-900 dark:text-white">
                  {progress.toFixed(0)}%
                </span>
              </div>

              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-1">
                {goal.name}
              </h3>

              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(progress, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color || "#7c3aed" }}
                />
              </div>

              <div className="space-y-1.5 mt-auto">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Terkumpul</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(goal.currentAmount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Target</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(goal.targetAmount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Sisa</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(remaining)}</span>
                </div>
                {goal.deadline && (
                  <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                    <Calendar className="w-3 h-3" />
                    <span>Target {formatDate(goal.deadline)}</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </motion.div>
    </motion.div>
  )
}

export default GoalsPage
