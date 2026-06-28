"use client"

import { motion } from "framer-motion"
import { useCategory, type CategoryConfig } from "@/context/CategoryContext"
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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 100 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onSelect}
      className={cn(
        "relative w-full text-left p-5 rounded-2xl border overflow-hidden transition-all",
        "bg-gradient-to-br",
        colorMap[category.color] || colorMap.violet,
        "hover:shadow-lg hover:shadow-violet-500/5"
      )}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          "w-14 h-14 rounded-xl flex items-center justify-center shrink-0",
          iconBgMap[category.color] || iconBgMap.violet
        )}>
          <Icon className="w-7 h-7" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-white">{category.name}</h3>
          <p className="text-xs text-zinc-400 mt-0.5">{category.description}</p>

          {itemCount && (
            <p className="text-[10px] font-semibold text-zinc-500 mt-2">{itemCount}</p>
          )}
        </div>

        {badge && (
          <span className="absolute top-3 right-3 text-[8px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30">
            {badge}
          </span>
        )}
      </div>
    </motion.button>
  )
}
