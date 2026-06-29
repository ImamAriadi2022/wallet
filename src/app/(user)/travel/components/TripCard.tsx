"use client"

import { MapPin } from "lucide-react"
import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripCardProps {
  trip: Trip
  type: "active" | "upcoming" | "planning" | "history"
  isSelected: boolean
  onSelect: (id: string, status: string) => void
}

export default function TripCard({ trip, type, isSelected, onSelect }: TripCardProps) {
  const progress = getTripProgress(trip.savedAmount || 0, trip.budget)

  let selectStyles = ""
  let badgeColor = ""

  if (isSelected) {
    switch (type) {
      case "active":
        selectStyles = "bg-emerald-500/5 border-emerald-500 text-emerald-950 dark:text-emerald-400 shadow-sm shadow-emerald-500/10 font-bold"
        break
      case "upcoming":
        selectStyles = "bg-amber-500/5 border-amber-500 text-amber-955 dark:text-amber-400 shadow-sm shadow-amber-500/10 font-bold"
        break
      case "planning":
        selectStyles = "bg-sky-500/5 border-sky-500 text-sky-955 dark:text-sky-400 shadow-sm shadow-sky-500/10 font-bold"
        break
      case "history":
        selectStyles = "bg-zinc-100/50 dark:bg-zinc-800/20 border-zinc-400 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold"
        break
    }
  } else {
    selectStyles = "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-355"
  }

  switch (type) {
    case "active":
      badgeColor = "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
      break
    case "upcoming":
      badgeColor = trip.status === "READY" ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-505" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
      break
    case "planning":
      badgeColor = "bg-sky-500/10 border-sky-500/20 text-sky-500"
      break
    case "history":
      badgeColor = "bg-zinc-500/10 border-zinc-500/20 text-zinc-500"
      break
  }

  return (
    <button
      key={trip.id}
      onClick={() => onSelect(trip.id, trip.status)}
      className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col gap-1.5 cursor-pointer relative overflow-hidden ${selectStyles}`}
    >
      {isSelected && (
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${
          type === "active" ? "bg-emerald-500" : type === "upcoming" ? "bg-amber-500" : type === "planning" ? "bg-sky-500" : "bg-zinc-500"
        }`} />
      )}
      
      <div className="flex items-center justify-between w-full">
        <span className="font-extrabold text-xs block truncate max-w-[130px]">{trip.title}</span>
        <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${badgeColor}`}>
          {trip.status}
        </span>
      </div>
      
      <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-bold">
        <MapPin className="w-3.5 h-3.5 text-rose-500/80" />
        <span className="truncate">{trip.destination}</span>
      </div>

      <div className="space-y-1 mt-0.5 w-full">
        <div className="flex justify-between text-[9px] font-semibold text-zinc-450">
          <span>Tabungan</span>
          <span>{progress.toFixed(0)}% ({formatCurrency(trip.savedAmount || 0)})</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
          <div 
            className={`h-full rounded-full ${
              progress >= 100 
                ? "bg-emerald-500" 
                : type === "active" 
                  ? "bg-emerald-500/70" 
                  : type === "upcoming" 
                    ? "bg-amber-500" 
                    : "bg-sky-500"
            }`} 
            style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }} 
          />
        </div>
      </div>
    </button>
  )
}

function getTripProgress(savings: number, budget: number) {
  if (budget === 0) return 0
  return (savings / budget) * 100
}
