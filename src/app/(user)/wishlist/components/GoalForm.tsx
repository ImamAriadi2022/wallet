"use client"

import { AnimatePresence } from "framer-motion"
import { Sparkles, X, Upload } from "lucide-react"
import { GoalCategory } from "@/types"

interface GoalFormProps {
  showAddModal: boolean
  setShowAddModal: (v: boolean) => void
  newName: string
  setNewName: (v: string) => void
  newDeadline: string
  setNewDeadline: (v: string) => void
  newColor: string
  setNewColor: (v: string) => void
  newCategory: GoalCategory
  setNewCategory: (v: GoalCategory) => void
  newMilestones: string[]
  setNewMilestones: (v: string[]) => void
  newFormMilestone: string
  setNewFormMilestone: (v: string) => void
  newImageUrl: string
  setNewImageUrl: (v: string) => void
  newQuote: string
  setNewQuote: (v: string) => void
  onAddGoal: () => void
  onGenerateAIMilestones: () => void
  onAddFormMilestone: () => void
  onCompressAndSetImage: (file: File, callback: (base64: string) => void) => void
  colorOptions: { label: string; value: string }[]
}

export default function GoalForm({
  showAddModal,
  setShowAddModal,
  newName,
  setNewName,
  newDeadline,
  setNewDeadline,
  newColor,
  setNewColor,
  newCategory,
  setNewCategory,
  newMilestones,
  setNewMilestones,
  newFormMilestone,
  setNewFormMilestone,
  newImageUrl,
  setNewImageUrl,
  newQuote,
  setNewQuote,
  onAddGoal,
  onGenerateAIMilestones,
  onAddFormMilestone,
  onCompressAndSetImage,
  colorOptions,
}: GoalFormProps) {
  return (
    <AnimatePresence>
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Wishlist Baru</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      const val = e.target.value as GoalCategory
                      setNewCategory(val)
                    }}
                    className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                  >
                    <option value="CAREER">Karier</option>
                    <option value="EDUCATION">Pendidikan</option>
                    <option value="PERSONAL">Pribadi</option>
                    <option value="OTHER">Lainnya</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455">Warna Kartu</label>
                  <select
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                  >
                    {colorOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455">Nama Target</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Lulus Sertifikasi Cloud, Belajar Coding"
                  className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-855 dark:text-white placeholder-zinc-400 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455">Tenggat Waktu (Opsional)</label>
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1.5 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455 block">Foto Dokumentasi Perjuangan (Opsional)</label>
                <div className="flex items-center gap-3">
                  {newImageUrl ? (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-955 flex-shrink-0">
                      <img src={newImageUrl} className="w-full h-full object-cover" alt="Preview" />
                      <button
                        type="button"
                        onClick={() => setNewImageUrl("")}
                        className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : (
                    <label className="w-16 h-16 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                      <Upload className="w-4 h-4" />
                      <span className="text-[8px] font-bold mt-1">Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) {
                            onCompressAndSetImage(file, setNewImageUrl)
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                  <div className="flex-1">
                    <div className="text-[9px] text-zinc-455 dark:text-zinc-500 font-semibold leading-relaxed">
                      Upload foto perjuangan Anda (format JPEG/PNG, otomatis dikompres).
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-455 block">Kata-kata Motivasi (Opsional)</label>
                <textarea
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  placeholder="Tulis kutipan pembakar semangat Anda..."
                  className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none min-h-[60px] resize-none"
                />
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-455">Detail Sasaran (Milestones)</label>
                  <button
                    type="button"
                    onClick={onGenerateAIMilestones}
                    className="text-[9px] font-black text-violet-650 dark:text-violet-400 hover:text-violet-500 flex items-center gap-0.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Rekomendasi AI</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFormMilestone}
                    onChange={(e) => setNewFormMilestone(e.target.value)}
                    placeholder="Tambah detail target..."
                    className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-white outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        onAddFormMilestone()
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={onAddFormMilestone}
                    className="bg-zinc-900 dark:bg-zinc-800 text-white dark:text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>

                {newMilestones.length > 0 && (
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {newMilestones.map((ms, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 p-2 rounded-xl text-xs font-semibold">
                        <span className="truncate text-zinc-800 dark:text-zinc-200">{idx + 1}. {ms}</span>
                        <button
                          type="button"
                          onClick={() => setNewMilestones(newMilestones.filter((_, i) => i !== idx))}
                          className="text-[10px] text-red-500 hover:text-red-700 font-bold ml-2 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={onAddGoal}
                className="w-full py-3.5 bg-violet-600 hover:bg-violet-755 text-white rounded-xl text-xs font-bold transition-all shadow-md active:scale-[0.98]"
              >
                Buat Wishlist Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
