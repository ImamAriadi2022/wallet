"use client"

import { motion } from "framer-motion"

interface GoalFiltersProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  totalGoalsCount: number
  careerGoalsCount: number
  educationGoalsCount: number
  personalGoalsCount: number
  otherGoalsCount: number
  itemVariants: any
}

export default function GoalFilters({
  activeTab,
  setActiveTab,
  totalGoalsCount,
  careerGoalsCount,
  educationGoalsCount,
  personalGoalsCount,
  otherGoalsCount,
  itemVariants,
}: GoalFiltersProps) {
  const tabs = [
    { id: "ALL", label: `Semua (${totalGoalsCount})` },
    { id: "CAREER", label: `Karier (${careerGoalsCount})` },
    { id: "EDUCATION", label: `Pendidikan (${educationGoalsCount})` },
    { id: "PERSONAL", label: `Pribadi (${personalGoalsCount})` },
    { id: "OTHER", label: `Lainnya (${otherGoalsCount})` },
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
