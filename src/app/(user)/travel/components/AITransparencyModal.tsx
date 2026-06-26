"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, Send } from "lucide-react"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

interface AITransparencyModalProps {
  showAIRequestModal: {
    type: "checklist" | "budget" | "itinerary" | "recommendation" | "evaluation"
    purpose: string
    accessedData: string[]
    provider: string
  } | null
  aiOutputEdited: any
  aiRevisionReason: string
  onClose: () => void
  onAiOutputEditedChange: (val: any) => void
  onRevisionReasonChange: (val: string) => void
  onSave: () => void
}

export default function AITransparencyModal({
  showAIRequestModal, aiOutputEdited, aiRevisionReason,
  onClose, onAiOutputEditedChange, onRevisionReasonChange, onSave
}: AITransparencyModalProps) {
  return (
    <AnimatePresence>
      {showAIRequestModal && (
        <motion.div
          key="ai-request-modal"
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
            className="bg-white dark:bg-zinc-900 w-full max-w-xl rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-violet-500 animate-pulse" />
                <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                  NEXAI Data Transparency Dashboard
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 text-[10px] space-y-2 font-semibold">
              <div className="flex justify-between">
                <span className="text-zinc-400">Tujuan Analisis:</span>
                <span className="text-zinc-905 dark:text-white text-right font-bold">{showAIRequestModal.purpose}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Data yang Diakses:</span>
                <span className="text-zinc-905 dark:text-white font-mono text-[9px] font-bold">{showAIRequestModal.accessedData.join(", ")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Penyedia Model (AI Provider):</span>
                <span className="text-violet-505 font-black">{showAIRequestModal.provider}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Hasil Rekomendasi AI (Dapat Diedit Manual):</label>
              
              {showAIRequestModal.type === "checklist" && Array.isArray(aiOutputEdited) && (
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {aiOutputEdited.map((item: any, i: number) => (
                    <div key={i} className="flex gap-2 items-center bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const updated = [...aiOutputEdited]
                          updated[i].name = e.target.value
                          onAiOutputEditedChange(updated)
                        }}
                        className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold px-2 py-1 rounded-lg dark:text-white"
                      />
                      <select
                         value={item.category}
                         onChange={(e) => {
                           const updated = [...aiOutputEdited]
                           updated[i].category = e.target.value
                           onAiOutputEditedChange(updated)
                         }}
                         className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold px-1 py-1 rounded-lg dark:text-white"
                       >
                         {["Pakaian", "Dokumen", "Elektronik", "Mandi & Kosmetik", "Obat-obatan", "Perlengkapan", "Lain-lain"].map(cat => (
                           <option key={cat} value={cat}>{cat}</option>
                         ))}
                       </select>
                      <input
                        type="number"
                        value={item.estimatedCost}
                        onChange={(e) => {
                          const updated = [...aiOutputEdited]
                          updated[i].estimatedCost = Number(e.target.value) || 0
                          onAiOutputEditedChange(updated)
                        }}
                        className="w-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold px-2 py-1 rounded-lg text-right dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {showAIRequestModal.type === "budget" && aiOutputEdited && (
                <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto">
                  {Object.keys(aiOutputEdited).map((key) => (
                    <div key={key} className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-zinc-400">{key}</label>
                      <input
                        type="number"
                        value={aiOutputEdited[key]}
                        onChange={(e) => {
                          onAiOutputEditedChange({
                            ...aiOutputEdited,
                            [key]: Number(e.target.value) || 0
                          })
                        }}
                        className="w-full px-3 py-1.5 rounded-xl bg-zinc-550 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {showAIRequestModal.type === "itinerary" && typeof aiOutputEdited === "string" && (
                <textarea
                  rows={8}
                  value={aiOutputEdited}
                  onChange={(e) => onAiOutputEditedChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-850 text-xs font-medium dark:text-white focus:outline-none"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
                Mengapa Anda merevisi hasil AI ini? (Catatan Umpan Balik AI Learning)
              </label>
              <input
                type="text"
                placeholder="Misal: Saya ingin menghemat biaya penginapan..."
                value={aiRevisionReason}
                onChange={(e) => onRevisionReasonChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-semibold placeholder-zinc-450 dark:text-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={onSave}
                className="flex-1 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Simpan &amp; Umpan Balik AI
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
