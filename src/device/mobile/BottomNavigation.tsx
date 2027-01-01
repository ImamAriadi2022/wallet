"use client"

import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCategory, type BottomNavItem } from "@/context/CategoryContext"
import { getIcon } from "@/device/icons"
import { cn } from "@/design-system/shared/utilities/cn"

const itemVariants = {
  hidden: { y: 12, opacity: 0 },
  visible: { y: 0, opacity: 1 },
}

export default function MobileBottomNavigation() {
  const pathname = usePathname()
  const { isInCategoryWorkspace, getNavItems, setActiveCategory, activeCategory } = useCategory()

  if (!isInCategoryWorkspace || activeCategory === "finance" || activeCategory === "settings" || pathname === "/pengaturan") return null

  const items = getNavItems()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-3 mb-2.5 backdrop-blur-md bg-[var(--surface)]/95 border border-[var(--border)] rounded-[18px] shadow-[var(--shadow-elevated)]">
        <div className="flex items-center justify-around px-1.5 py-1.5">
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
                  transition={{ delay: idx * 0.02, duration: 0.16 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => {
                      if (item.id === "home") setActiveCategory("home")
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] py-1.5 px-2.5 rounded-[12px] transition-colors",
                      isActive
                        ? "text-[var(--accent)] bg-[var(--accent-subtle)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                    <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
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
