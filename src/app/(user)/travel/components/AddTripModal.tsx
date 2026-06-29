"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

interface AddTripModalProps {
  show: boolean
  onClose: () => void
  newTrip: {
    title: string
    destination: string
    startDate: string
    endDate: string
    transport: string
    accommodation: string
    food: string
    tourism: string
    shopping: string
    emergencyFund: string
    other: string
  }
  onNewTripChange: (trip: any) => void
  onSave: () => void
}

export default function AddTripModal({ show, onClose, newTrip, onNewTripChange, onSave }: AddTripModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="add-trip-modal"
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-850">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Buat Rencana Perjalanan Baru
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Nama Rencana Trip
                </label>
                <input
                  type="text"
                  value={newTrip.title}
                  onChange={(e) => onNewTripChange({ ...newTrip, title: e.target.value })}
                  placeholder="Contoh: Liburan Bali 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Kota Destinasi
                </label>
                <input
                  type="text"
                  value={newTrip.destination}
                  onChange={(e) => onNewTripChange({ ...newTrip, destination: e.target.value })}
                  placeholder="Contoh: Denpasar, Bali"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    value={newTrip.startDate}
                    onChange={(e) => onNewTripChange({ ...newTrip, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    value={newTrip.endDate}
                    onChange={(e) => onNewTripChange({ ...newTrip, endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-850">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={onSave}
                className="flex-1 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
              >
                Simpan Rencana Trip
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
