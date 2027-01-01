"use client"

import { motion } from "framer-motion"
import { type CategoryConfig } from "@/context/CategoryContext"
import { getIcon } from "@/device/icons"
import { cn } from "@/design-system/shared/utilities/cn"

const iconBgMap: Record<string, string> = {
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  violet: "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  blue: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
  rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  sky: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
  pink: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
}

interface CategoryCardProps {
  category: CategoryConfig
  itemCount?: string
  badge?: string
  onSelect: () => void
  index: number
}

export default function CategoryCard({ category, badge, onSelect, index }: CategoryCardProps) {
  const Icon = getIcon(category.icon)

  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.16 }}
      whileTap={{ scale: 0.97 }}
      onClick={onSelect}
      className={cn(
        "relative flex flex-col items-center justify-center text-center p-3 rounded-[14px] border overflow-hidden transition-colors aspect-square w-full min-h-[88px] cursor-pointer",
        "bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-secondary)] shadow-[var(--shadow-card)]"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-[10px] flex items-center justify-center mb-2 shrink-0",
        iconBgMap[category.color] || iconBgMap.violet
      )}>
        <Icon className="w-5 h-5" strokeWidth={1.75} />
      </div>

      <span className="text-[12px] font-medium text-[var(--text-primary)] leading-tight line-clamp-1">
        {category.name}
      </span>

      {badge && (
        <span className="mt-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)]">
          {badge}
        </span>
      )}
    </motion.button>
  )
}
