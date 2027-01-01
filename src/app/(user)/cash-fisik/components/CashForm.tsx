"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Minus, ArrowDownCircle, X, Smartphone, Wallet } from "lucide-react"
import type { Account } from "@/types"
import { formatCurrency } from "@/lib/formatter"

type ActiveModal = "tarik-tunai" | "tambah-akun" | null

interface CashTransferFormData {
  sourceId: string
  destId: string
  amount: string
  fee: string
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

interface CashFormProps {
  activeModal: ActiveModal
  setActiveModal: (v: ActiveModal) => void
  form2: CashTransferFormData
  setForm2: (v: CashTransferFormData) => void
  cashAccounts: Account[]
  digitalAccounts: Account[]
  handleTarikTunai: () => void
  saving: boolean
}

export default function CashForm({
  activeModal,
  setActiveModal,
  form2,
  setForm2,
  cashAccounts,
  digitalAccounts,
  handleTarikTunai,
  saving,
}: CashFormProps) {
  const eligibleSourceAccounts = digitalAccounts.filter((a) => a.id !== form2.destId)
  const eligibleDestAccounts = cashAccounts.filter((a) => a.id !== form2.sourceId)

  return (
    <>
      {/* MODAL TARIK TUNAI */}
      <AnimatePresence>
        {activeModal === "tarik-tunai" && (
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
                    <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tarik Tunai
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tarik saldo digital ke dompet fisik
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
                      Dari Akun Digital
                    </label>
                    <select
                      value={form2.sourceId}
                      onChange={(e) => setForm2({ ...form2, sourceId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun sumber</option>
                      {eligibleSourceAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          <Smartphone className="w-4 h-4 inline" /> {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Ke Dompet Fisik
                    </label>
                    <select
                      value={eligibleDestAccounts.find((a) => a.id === form2.destId) ? form2.destId : ""}
                      onChange={(e) => setForm2({ ...form2, destId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      <option value="" disabled>Pilih dompet tujuan</option>
                      {eligibleDestAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          <Wallet className="w-4 h-4 inline" /> {a.name} — {formatCurrency(a.balance)}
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
                      value={form2.amount}
                      onChange={(e) => setForm2({ ...form2, amount: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Biaya Admin <span className="text-zinc-400 font-normal normal-case">(opsional)</span>
                    </label>
                    <input
                      type="number"
                      value={form2.fee}
                      onChange={(e) => setForm2({ ...form2, fee: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Catatan <span className="text-zinc-400 font-normal normal-case">(opsional)</span>
                    </label>
                    <input
                      type="text"
                      value={form2.notes}
                      onChange={(e) => setForm2({ ...form2, notes: e.target.value })}
                      placeholder="Contoh: Tarik tunai"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTarikTunai}
                    disabled={saving || !form2.sourceId || !form2.destId || !form2.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Minus className="w-4 h-4" />
                        <span>Tarik Tunai</span>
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
