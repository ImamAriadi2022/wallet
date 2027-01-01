"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, Plane, MapPin, Wallet } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { formatCurrency } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function TabletTravelWorkspace() {
  const { trips } = useApp()
  const { setActiveCategory } = useCategory()
  const activeTrips = trips.filter((t) => t?.actualExpense < t?.budget).slice(0, 6)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-24"
    >
      <div className="px-6 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
        <div>
          <h1 className="text-xl font-black text-[var(--text-primary)]">Travel</h1>
          <p className="text-xs text-[var(--text-tertiary)]">Trip & Planning</p>
        </div>
      </div>

      <div className="px-6 mb-6 flex gap-3">
        {[
          { label: "Trips", icon: Plane, href: "/travel", color: "text-sky-400 bg-sky-500/10" },
          { label: "Budget", icon: Wallet, href: "/travel", color: "text-emerald-400 bg-emerald-500/10" },
          { label: "Places", icon: MapPin, href: "/travel", color: "text-rose-400 bg-rose-500/10" },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.label} href={item.href} className={cn("flex items-center gap-3 rounded-xl px-5 py-3 border border-[var(--border)]", item.color)}>
              <Icon className="w-5 h-5" />
              <span className="text-sm font-bold">{item.label}</span>
            </Link>
          )
        })}
      </div>

      <div className="px-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)] mb-3">
          Active Trips ({activeTrips.length})
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {activeTrips.map((trip) => {
            const spentPercent = trip.budget > 0 ? (trip.actualExpense / trip.budget) * 100 : 0
            return (
              <div key={trip.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-base font-bold text-[var(--text-primary)]">{trip.title}</h4>
                    <p className="text-xs text-[var(--text-tertiary)]">{trip.destination}</p>
                  </div>
                  <span className="text-[8px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">{trip.startDate}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--surface-secondary)] overflow-hidden">
                  <div className="h-full rounded-full bg-sky-500" style={{ width: `${Math.min(spentPercent, 100)}%` }} />
                </div>
                <div className="flex justify-between mt-2 text-[10px] text-[var(--text-tertiary)]">
                  <span>Spent: {formatCurrency(trip.actualExpense)}</span>
                  <span>Budget: {formatCurrency(trip.budget)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
