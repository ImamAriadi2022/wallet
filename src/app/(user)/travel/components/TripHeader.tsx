"use client"

import { motion } from "framer-motion"
import { Plane, MapPin, CalendarRange, Send } from "lucide-react"
import { Trip } from "@/types"
import { formatShortDate } from "@/lib/formatter"

interface TripHeaderProps {
  selectedTrip: Trip
  onShare: () => void
  onStatusChange: (id: string, status: string) => void
}

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "PLANNING":
      return "bg-sky-500/10 border-sky-500/20 text-sky-500"
    case "SAVING":
      return "bg-amber-500/10 border-amber-500/20 text-amber-500 font-bold"
    case "READY":
      return "bg-indigo-500/10 border-indigo-500/20 text-indigo-500 font-extrabold"
    case "ACTIVE":
      return "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 font-black animate-pulse"
    case "COMPLETED":
      return "bg-zinc-500/10 border-zinc-500/20 text-zinc-500"
    case "CANCELLED":
      return "bg-rose-500/10 border-rose-500/20 text-rose-500"
    default:
      return "bg-zinc-100 text-zinc-650"
  }
}

export default function TripHeader({ selectedTrip, onShare, onStatusChange }: TripHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-850 pb-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-100 to-indigo-100 dark:from-sky-950/40 dark:to-indigo-955/40 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-zinc-200/10 shrink-0 shadow-sm">
          <Plane className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-black text-zinc-900 dark:text-white">
              {selectedTrip.title}
            </h3>
            <span className={`text-[9px] font-black uppercase tracking-wider border px-2 py-0.5 rounded-full ${getStatusBadgeClass(selectedTrip.status)}`}>
              {selectedTrip.status}
            </span>
          </div>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold flex items-center gap-1.5 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            {selectedTrip.destination}
            <span className="text-zinc-300">•</span>
            <CalendarRange className="w-3.5 h-3.5" />
            {formatShortDate(selectedTrip.startDate)} - {formatShortDate(selectedTrip.endDate)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onShare}
          className="px-3.5 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Bagikan
        </button>
        <select
          value={selectedTrip.status}
          onChange={(e) => onStatusChange(selectedTrip.id, e.target.value)}
          className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
        >
          <option value="PLANNING">Fase: Planning (Ide)</option>
          <option value="SAVING">Fase: Saving (Menabung)</option>
          <option value="READY">Fase: Ready (Siap Berangkat)</option>
          <option value="ACTIVE">Fase: Active (Trip Aktif)</option>
          <option value="COMPLETED">Fase: Completed (Selesai)</option>
          <option value="CANCELLED">Fase: Archived (Arsip)</option>
        </select>
      </div>
    </div>
  )
}
