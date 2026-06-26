"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { CreditCard, ShieldCheck, AlertCircle } from "lucide-react"

interface Props {
  open: boolean
  selectedPlan: string
  processing: boolean
  onClose: () => void
  onSubmit: (data: { cardName: string; cardNumber: string; expiry: string; cvc: string }) => void
}

export default function BillingPaymentModal({ open, selectedPlan, processing, onClose, onSubmit }: Props) {
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardNumber || !expiry || !cvc || !cardName) return
    onSubmit({ cardName, cardNumber, expiry, cvc })
    setSuccess(true)
    setTimeout(() => {
      setSuccess(false)
      setCardName("")
      setCardNumber("")
      setExpiry("")
      setCvc("")
      onClose()
    }, 1500)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-violet-500" />
            Setup Pembayaran
          </h3>
          <button
            onClick={() => !processing && onClose()}
            className="text-xs font-bold text-zinc-400 hover:text-zinc-650 cursor-pointer"
          >
            Tutup
          </button>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-6 space-y-3"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-2 animate-bounce">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Pembayaran Sukses!</h4>
              <p className="text-[11px] text-zinc-450 max-w-xs mx-auto">
                Lisensi Anda telah diperbarui ke plan <span className="font-bold text-violet-500">{selectedPlan}</span> secara instan.
              </p>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-zinc-50 dark:bg-zinc-950/60 p-3 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-xs font-semibold text-zinc-600 dark:text-zinc-450 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-violet-500 shrink-0" />
                <span>
                  Anda membeli plan <span className="text-zinc-900 dark:text-white font-bold">{selectedPlan}</span>. Masukkan data kartu kredit untuk memproses.
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Pemegang Kartu</label>
                <input
                  type="text"
                  placeholder="Imam Ariadi"
                  required
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  disabled={processing}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nomor Kartu Kredit</label>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  required
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  disabled={processing}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Masa Berlaku (MM/YY)</label>
                  <input
                    type="text"
                    placeholder="12/28"
                    required
                    maxLength={5}
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    disabled={processing}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">CVC</label>
                  <input
                    type="text"
                    placeholder="123"
                    required
                    maxLength={3}
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    disabled={processing}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={processing || !cardNumber || !expiry || !cvc || !cardName}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {processing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memproses Pembayaran...</span>
                  </>
                ) : (
                  <span>Bayar & Upgrade Instan</span>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
