"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X, TrendingUp } from "lucide-react"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

interface AddExpenseModalProps {
  show: boolean
  onClose: () => void
  expenseTitle: string
  onTitleChange: (val: string) => void
  expenseCategory: string
  onCategoryChange: (val: string) => void
  expenseAmount: string
  onAmountChange: (val: string) => void
  onSave: () => void
}

export default function AddExpenseModal({
  show, onClose, expenseTitle, onTitleChange,
  expenseCategory, onCategoryChange, expenseAmount, onAmountChange, onSave
}: AddExpenseModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="add-expense-modal"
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
            className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-4"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <TrendingUp className="w-5 h-5 text-rose-500" />
                Catat Pengeluaran Trip
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Nama / Keterangan Pengeluaran
                </label>
                <input
                  type="text"
                  value={expenseTitle}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="Contoh: Tiket wisata / Makan Siang"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Kategori Pengeluaran
                </label>
                <select
                  value={expenseCategory}
                  onChange={(e) => onCategoryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                >
                  <option value="transport">Transportasi</option>
                  <option value="accommodation">Akomodasi</option>
                  <option value="food">Konsumsi (Makanan)</option>
                  <option value="tourism">Wisata</option>
                  <option value="shopping">Belanja</option>
                  <option value="emergencyFund">Dana Darurat</option>
                  <option value="other">Lain-lain</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Nominal Pengeluaran
                </label>
                <input
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => onAmountChange(e.target.value)}
                  placeholder="Rp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={onSave}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
              >
                Simpan Pengeluaran
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
