"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Gift, FolderHeart, Clock } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobileWishlistWorkspace() {
  const { wishlist } = useApp()
  const { setActiveCategory } = useCategory()

  const items = wishlist.filter((w) => w?.status !== 'PURCHASED').slice(0, 5)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-24"
    >
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
        <div>
          <h1 className="text-lg font-black text-[var(--text-primary)]">Wishlist</h1>
          <p className="text-[10px] text-[var(--text-tertiary)]">Impian & Favorit</p>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Wishlist", icon: Gift, href: "/wishlist", color: "text-pink-400 bg-pink-500/10" },
            { label: "Collections", icon: FolderHeart, href: "/wishlist", color: "text-violet-400 bg-violet-500/10" },
            { label: "History", icon: Clock, href: "/wishlist", color: "text-amber-400 bg-amber-500/10" },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn("flex flex-col items-center gap-2 rounded-xl p-3 border border-[var(--border)]", item.color)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="px-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)] mb-2">
          Saved Items ({items.length})
        </h3>
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{item.title}</p>
                <p className="text-[9px] text-[var(--text-tertiary)]">{item.storeType}</p>
              </div>
              <span className="text-xs font-extrabold text-pink-400">
                {formatCurrency(item.currentPrice)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
