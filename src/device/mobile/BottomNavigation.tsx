"use client"

import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCategory, type BottomNavItem } from "@/context/CategoryContext"
import { getIcon } from "@/device/icons"
import { cn } from "@/design-system/shared/utilities/cn"

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
}

export default function MobileBottomNavigation() {
  const pathname = usePathname()
  const { isInCategoryWorkspace, getNavItems, setActiveCategory, activeCategory } = useCategory()

  if (!isInCategoryWorkspace || activeCategory === "finance") return null

  const items = getNavItems()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className="mx-4 mb-3 backdrop-blur-xl bg-zinc-900/90 dark:bg-zinc-950/90 border border-zinc-800/80 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-around px-1 py-1">
          <AnimatePresence mode="popLayout">
            {items.map((item: BottomNavItem, idx: number) => {
              const Icon = getIcon(item.icon)
              const isActive =
                item.id === "home"
                  ? !isInCategoryWorkspace
                  : pathname === item.href || pathname.startsWith(item.href + "/")

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={itemVariants}
                  transition={{ delay: idx * 0.03, type: "spring", stiffness: 200 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (item.id === "home") setActiveCategory("home")
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 min-w-[56px] py-1.5 px-2 rounded-xl transition-all",
                      isActive
                        ? "text-violet-400 bg-violet-500/10"
                        : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[9px] font-bold tracking-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  )
}
