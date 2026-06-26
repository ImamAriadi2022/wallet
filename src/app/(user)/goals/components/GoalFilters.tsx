"use client"

import { motion } from "framer-motion"
import { Goal } from "@/types"

interface GoalFiltersProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  totalGoalsCount: number
  financialGoalsCount: number
  careerGoalsCount: number
  educationGoalsCount: number
  projectGoalsCount: number
  itemVariants: any
}

export default function GoalFilters({
  activeTab,
  setActiveTab,
  totalGoalsCount,
  financialGoalsCount,
  careerGoalsCount,
  educationGoalsCount,
  projectGoalsCount,
  itemVariants,
}: GoalFiltersProps) {
  const tabs = [
    { id: "ALL", label: `Semua (${totalGoalsCount})` },
    { id: "FINANCIAL", label: `Keuangan (${financialGoalsCount})` },
    { id: "CAREER", label: `Karier (${careerGoalsCount})` },
    { id: "EDUCATION", label: `Pendidikan (${educationGoalsCount})` },
    { id: "PROJECT", label: `Proyek (${projectGoalsCount})` },
  ]

  return (
    <motion.div
      variants={itemVariants}
      className="flex bg-zinc-105 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full sm:w-auto self-start overflow-x-auto no-scrollbar"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === tab.id
              ? "bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </motion.div>
  )
}
