"use client"

import { motion } from "framer-motion"
import { type CategoryConfig } from "@/context/CategoryContext"
import { getIcon } from "@/device/icons"
import { cn } from "@/design-system/shared/utilities/cn"

const colorMap: Record<string, string> = {
  emerald: "from-emerald-600/20 to-emerald-600/5 border-emerald-800/30 text-emerald-400",
  violet: "from-violet-600/20 to-violet-600/5 border-violet-800/30 text-violet-400",
  blue: "from-blue-600/20 to-blue-600/5 border-blue-800/30 text-blue-400",
  rose: "from-rose-600/20 to-rose-600/5 border-rose-800/30 text-rose-400",
  sky: "from-sky-600/20 to-sky-600/5 border-sky-800/30 text-sky-400",
  pink: "from-pink-600/20 to-pink-600/5 border-pink-800/30 text-pink-400",
  amber: "from-amber-600/20 to-amber-600/5 border-amber-800/30 text-amber-400",
}

const iconBgMap: Record<string, string> = {
  emerald: "bg-emerald-500/10 text-emerald-400",
  violet: "bg-violet-500/10 text-violet-400",
  blue: "bg-blue-500/10 text-blue-400",
  rose: "bg-rose-500/10 text-rose-400",
  sky: "bg-sky-500/10 text-sky-400",
  pink: "bg-pink-500/10 text-pink-400",
  amber: "bg-amber-500/10 text-amber-400",
}

interface CategoryCardProps {
  category: CategoryConfig
  itemCount?: string
  badge?: string
  onSelect: () => void
  index: number
}

export default function CategoryCard({ category, itemCount, badge, onSelect, index }: CategoryCardProps) {
  const Icon = getIcon(category.icon)

  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 100 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onSelect}
      className={cn(
        "relative flex flex-col items-center justify-center text-center p-3 rounded-xl border overflow-hidden transition-all aspect-square w-full",
        "bg-gradient-to-br",
        colorMap[category.color] || colorMap.violet,
        "hover:shadow-md hover:shadow-violet-500/5"
      )}
    >
      <div className={cn(
        "w-9 h-9 rounded-lg flex items-center justify-center mb-1.5 shrink-0",
        iconBgMap[category.color] || iconBgMap.violet
      )}>
        <Icon className="w-5 h-5" />
      </div>

      <h3 className="text-[11px] font-black text-white truncate w-full px-0.5">
        {category.name}
      </h3>

      {badge && (
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse border border-violet-500/30" />
      )}
    </motion.button>
  )
}
