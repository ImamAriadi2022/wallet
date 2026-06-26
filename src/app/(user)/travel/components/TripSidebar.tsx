"use client"

import { motion } from "framer-motion"
import TripCard from "./TripCard"
import { Trip } from "@/types"

interface TripSidebarProps {
  sidebarTab: 'berjalan' | 'terdekat' | 'rencana' | 'riwayat'
  setSidebarTab: (tab: 'berjalan' | 'terdekat' | 'rencana' | 'riwayat') => void
  activeTrips: Trip[]
  upcomingTrips: Trip[]
  planningTrips: Trip[]
  historicalTrips: Trip[]
  selectedTripId: string | null
  onSelectTrip: (id: string, status: string) => void
}

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
}

export default function TripSidebar({
  sidebarTab, setSidebarTab,
  activeTrips, upcomingTrips, planningTrips, historicalTrips,
  selectedTripId, onSelectTrip
}: TripSidebarProps) {
  return (
    <motion.div variants={itemVariants} className="lg:col-span-1 space-y-4">
      <div className="flex flex-col gap-2">
        <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 block">Daftar Trip Rencana</span>
        
        <div className="grid grid-cols-4 p-1 bg-zinc-105 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-850">
          <button
            onClick={() => setSidebarTab('berjalan')}
            className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
              sidebarTab === 'berjalan'
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            Berjalan
          </button>
          <button
            onClick={() => setSidebarTab('terdekat')}
            className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
              sidebarTab === 'terdekat'
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            Terdekat
          </button>
          <button
            onClick={() => setSidebarTab('rencana')}
            className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
              sidebarTab === 'rencana'
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            Rencana
          </button>
          <button
            onClick={() => setSidebarTab('riwayat')}
            className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
              sidebarTab === 'riwayat'
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            Riwayat
          </button>
        </div>
      </div>

      <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-none">
        {sidebarTab === 'berjalan' && (
          <>
            {activeTrips.length > 0 ? (
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-emerald-500 flex items-center gap-1.5 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Trip Sedang Berjalan
                </span>
                {activeTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    type="active"
                    isSelected={trip.id === selectedTripId}
                    onSelect={onSelectTrip}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-450 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                Tidak ada trip berjalan
              </div>
            )}
          </>
        )}

        {sidebarTab === 'terdekat' && (
          <>
            {upcomingTrips.length > 0 ? (
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-amber-500 flex items-center gap-1 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Trip Terdekat (Menabung/Siap)
                </span>
                {upcomingTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    type="upcoming"
                    isSelected={trip.id === selectedTripId}
                    onSelect={onSelectTrip}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-450 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                Tidak ada trip terdekat
              </div>
            )}
          </>
        )}

        {sidebarTab === 'rencana' && (
          <>
            {planningTrips.length > 0 ? (
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-sky-505 flex items-center gap-1 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  Ide & Perencanaan
                </span>
                {planningTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    type="planning"
                    isSelected={trip.id === selectedTripId}
                    onSelect={onSelectTrip}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-455 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                Tidak ada ide rencana trip
              </div>
            )}
          </>
        )}

        {sidebarTab === 'riwayat' && (
          <>
            {historicalTrips.length > 0 ? (
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-black tracking-widest text-zinc-400 flex items-center gap-1 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                  Riwayat Selesai
                </span>
                {historicalTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    type="history"
                    isSelected={trip.id === selectedTripId}
                    onSelect={onSelectTrip}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-455 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                Tidak ada riwayat trip selesai
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}
