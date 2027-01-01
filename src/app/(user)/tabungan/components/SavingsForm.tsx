"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Minus,
  ArrowUpCircle,
  ArrowDownCircle,
  X,
} from "lucide-react"
import type { Account } from "@/types"
import { formatCurrency } from "@/lib/formatter"

type ActiveModal = "setor" | "tarik" | "tambah-target" | "edit-goal" | "hapus-goal" | null

interface SavingsFormData {
  fromAccountId: string
  toAccountId: string
  amount: string
  notes: string
}

const overlayVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
}

const drawerVariants = {
  hidden: { x: "100%" },
  show: { x: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
  exit: { x: "100%", transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
}

interface SavingsFormProps {
  activeModal: ActiveModal
  setActiveModal: (v: ActiveModal) => void
  formSetor: SavingsFormData
  setFormSetor: (v: SavingsFormData) => void
  formTarik: SavingsFormData
  setFormTarik: (v: SavingsFormData) => void
  savingsAccounts: Account[]
  sourceAccounts: Account[]
  handleSetor: () => void
  handleTarik: () => void
  saving: boolean
}

export default function SavingsForm({
  activeModal,
  setActiveModal,
  formSetor,
  setFormSetor,
  formTarik,
  setFormTarik,
  savingsAccounts,
  sourceAccounts,
  handleSetor,
  handleTarik,
  saving,
}: SavingsFormProps) {
  const setorTarget = savingsAccounts.find(a => a.id === formSetor.toAccountId)
  const tarikSource = savingsAccounts.find(a => a.id === formTarik.fromAccountId)
  return (
    <>
      {/* MODAL SETOR TABUNGAN */}
      <AnimatePresence>
        {activeModal === "setor" && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-end"
          >
            <motion.div
              variants={drawerVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-full bg-white dark:bg-zinc-900 shadow-2xl border-l border-zinc-200/50 dark:border-zinc-800/80 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <ArrowUpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Setor Tabungan
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {setorTarget ? `Ke: ${setorTarget.name}` : "Pilih akun tujuan"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Dari Akun
                    </label>
                    {sourceAccounts.length === 0 ? (
                      <p className="text-xs text-red-500 dark:text-red-400 py-2">
                        Tidak ada akun sumber. Buat akun digital atau cash fisik terlebih dahulu.
                      </p>
                    ) : (
                      <select
                        value={formSetor.fromAccountId}
                        onChange={(e) => setFormSetor({ ...formSetor, fromAccountId: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                      >
                        <option value="" disabled>Pilih akun sumber</option>
                        {sourceAccounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} — {formatCurrency(a.balance)}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Ke Akun Tabungan
                    </label>
                    <select
                      value={formSetor.toAccountId}
                      onChange={(e) => setFormSetor({ ...formSetor, toAccountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun tujuan</option>
                      {savingsAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Nominal
                    </label>
                    <input
                      type="number"
                      value={formSetor.amount}
                      onChange={(e) => setFormSetor({ ...formSetor, amount: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Catatan <span className="text-zinc-400 font-normal normal-case">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      value={formSetor.notes}
                      onChange={(e) => setFormSetor({ ...formSetor, notes: e.target.value })}
                      placeholder="Contoh: Setoran bulanan"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleSetor}
                    disabled={saving || !formSetor.fromAccountId || !formSetor.toAccountId || !formSetor.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Setor Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL TARIK TABUNGAN */}
      <AnimatePresence>
        {activeModal === "tarik" && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-end"
          >
            <motion.div
              variants={drawerVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-full bg-white dark:bg-zinc-900 shadow-2xl border-l border-zinc-200/50 dark:border-zinc-800/80 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tarik Tabungan
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {tarikSource ? `Dari: ${tarikSource.name}` : "Pilih akun sumber"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveModal(null)}
                    className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Dari Akun Tabungan
                    </label>
                    <select
                      value={formTarik.fromAccountId}
                      onChange={(e) => setFormTarik({ ...formTarik, fromAccountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun sumber</option>
                      {savingsAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Ke Akun Tujuan
                    </label>
                    {sourceAccounts.length === 0 ? (
                      <p className="text-xs text-red-500 dark:text-red-400 py-2">
                        Tidak ada akun tujuan. Buat akun digital atau cash fisik terlebih dahulu.
                      </p>
                    ) : (
                      <select
                        value={formTarik.toAccountId}
                        onChange={(e) => setFormTarik({ ...formTarik, toAccountId: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                      >
                        <option value="" disabled>Pilih akun tujuan</option>
                        {sourceAccounts.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} — {formatCurrency(a.balance)}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Nominal
                    </label>
                    <input
                      type="number"
                      value={formTarik.amount}
                      onChange={(e) => setFormTarik({ ...formTarik, amount: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Catatan <span className="text-zinc-400 font-normal normal-case">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      value={formTarik.notes}
                      onChange={(e) => setFormTarik({ ...formTarik, notes: e.target.value })}
                      placeholder="Contoh: Penarikan darurat"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTarik}
                    disabled={saving || !formTarik.fromAccountId || !formTarik.toAccountId || !formTarik.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Minus className="w-4 h-4" />
                        <span>Tarik Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  )
}
