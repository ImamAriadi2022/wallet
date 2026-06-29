"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle } from "lucide-react"
import { Trip } from "@/types"
import { formatCurrency } from "@/lib/formatter"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

interface ExpenseWarningModalProps {
  show: boolean
  pendingExpense: { amount: number; category: string; title: string } | null
  selectedTrip: Trip | null
  onCancel: () => void
  onConfirm: () => void
}

export default function ExpenseWarningModal({
  show, pendingExpense, selectedTrip, onCancel, onConfirm
}: ExpenseWarningModalProps) {
  return (
    <AnimatePresence>
      {show && pendingExpense && (
        <motion.div
          key="expense-warning-modal"
          variants={backdrop}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-red-500/30 space-y-4"
          >
            <div className="flex items-center gap-3 text-red-500">
              <div className="p-2 rounded-xl bg-red-500/10">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
                Peringatan Anggaran Terlewati!
              </h3>
            </div>

            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed font-semibold">
              Pengeluaran sebesar **{formatCurrency(pendingExpense.amount)}** untuk kategori **{pendingExpense.category.toUpperCase()}** terdeteksi akan **melebihi batas anggaran** (overbudget) yang direncanakan!
            </p>

            <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-[10px] font-bold text-red-600 dark:text-red-400 space-y-1">
              <div className="flex justify-between">
                <span>Nama:</span>
                <span>{pendingExpense.title}</span>
              </div>
              <div className="flex justify-between">
                <span>Jumlah:</span>
                <span>{formatCurrency(pendingExpense.amount)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-red-500/10 mt-1">
                <span>Sisa Anggaran:</span>
                <span>{formatCurrency(selectedTrip ? selectedTrip.budget - selectedTrip.actualExpense : 0)}</span>
              </div>
            </div>

            <p className="text-[10px] text-zinc-400 font-bold text-center">
              Apakah Anda yakin ingin tetap menyimpan transaksi pengeluaran ini secara paksa?
            </p>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onCancel}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Batalkan
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
              >
                Ya, Tetap Simpan
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
