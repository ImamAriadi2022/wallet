"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X, Send } from "lucide-react"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

interface ShareModalProps {
  show: boolean
  onClose: () => void
  shareLink: string
  whatsAppUrl: string
}

export default function ShareModal({ show, onClose, shareLink, whatsAppUrl }: ShareModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="share-modal"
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
            className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Send className="w-5 h-5 text-violet-500" />
                Bagikan Rencana Perjalanan
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                Gunakan tautan di bawah ini untuk membagikan checklist barang bawaan, estimasi budget, dan agenda harian Anda ke orang lain secara publik.
              </p>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-black tracking-widest text-zinc-400">Tautan Publik Share</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareLink}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-550 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-[11px] font-bold text-zinc-650 dark:text-zinc-300 outline-none"
                  />
                  <button
                    onClick={() => {
                      if (navigator.clipboard?.writeText) {
                        navigator.clipboard.writeText(shareLink)
                      }
                      alert("Tautan berhasil disalin ke clipboard!")
                    }}
                    className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-800 dark:text-white transition-colors cursor-pointer"
                  >
                    Salin
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.835-3c1.654.982 3.51 1.5 5.409 1.5 5.565 0 10.093-4.52 10.096-10.077.002-2.691-1.041-5.22-2.939-7.121C17.556 3.398 15.034 2.35 12.348 2.35 6.786 2.35 2.26 6.87 2.257 12.43c-.002 1.798.465 3.553 1.353 5.086L2.6 21.847l4.292-1.127z"/>
                  </svg>
                  Bagikan ke WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
