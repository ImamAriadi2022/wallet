"use client"

import { AnimatePresence } from "framer-motion"
import { Sparkles, X, Upload } from "lucide-react"
import { GoalCategory } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface GoalFormProps {
  showAddModal: boolean
  setShowAddModal: (v: boolean) => void
  newName: string
  setNewName: (v: string) => void
  newTargetAmount: string
  setNewTargetAmount: (v: string) => void
  newDeadline: string
  setNewDeadline: (v: string) => void
  newColor: string
  setNewColor: (v: string) => void
  newCategory: GoalCategory
  setNewCategory: (v: GoalCategory) => void
  newSyncType: "MANUAL" | "ACCOUNT" | "TRIP" | "WISHLIST"
  setNewSyncType: (v: "MANUAL" | "ACCOUNT" | "TRIP" | "WISHLIST") => void
  newSyncId: string
  setNewSyncId: (v: string) => void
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
  accounts: any[]
  trips: any[]
  wishlist: any[]
  colorOptions: { label: string; value: string }[]
}

export default function GoalForm({
  showAddModal,
  setShowAddModal,
  newName,
  setNewName,
  newTargetAmount,
  setNewTargetAmount,
  newDeadline,
  setNewDeadline,
  newColor,
  setNewColor,
  newCategory,
  setNewCategory,
  newSyncType,
  setNewSyncType,
  newSyncId,
  setNewSyncId,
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
  accounts,
  trips,
  wishlist,
  colorOptions,
}: GoalFormProps) {
  return (
    <AnimatePresence>
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Target (Goal)</h3>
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
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Kategori Goal</label>
                  <select
                    value={newCategory}
                    onChange={(e) => {
                      const val = e.target.value as GoalCategory
                      setNewCategory(val)
                      setNewSyncType("MANUAL")
                      setNewSyncId("")
                    }}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                  >
                    <option value="FINANCE">Keuangan</option>
                    <option value="CAREER">Karier</option>
                    <option value="EDUCATION">Pendidikan</option>
                    <option value="PROJECT">Proyek</option>
                    <option value="PERSONAL">Gaya Hidup / Lainnya</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Warna Kartu</label>
                  <select
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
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
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Target</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Dana Laptop Baru, Lulus Sertifikasi"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-855 dark:text-white placeholder-zinc-400 outline-none"
                />
              </div>

              {newCategory === "FINANCE" && (
                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-450 block">Sinkronisasi Keuangan</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-bold text-zinc-400">Tipe Sinkronisasi</span>
                      <select
                        value={newSyncType}
                        onChange={(e) => {
                          setNewSyncType(e.target.value as "MANUAL" | "ACCOUNT" | "TRIP" | "WISHLIST")
                          setNewSyncId("")
                        }}
                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-855 dark:text-white outline-none"
                      >
                        <option value="MANUAL">Manual (Tidak Sinkron)</option>
                        <option value="ACCOUNT">Tabungan (Rekening)</option>
                        <option value="TRIP">Rencana Travel (Trip)</option>
                        <option value="WISHLIST">Wishlist (Barang Impian)</option>
                      </select>
                    </div>

                    {newSyncType !== "MANUAL" && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-zinc-400">Pilih Sumber</span>
                        <select
                          value={newSyncId}
                          onChange={(e) => {
                            const val = e.target.value
                            setNewSyncId(val)
                            if (newSyncType === "WISHLIST") {
                              const item = wishlist.find(w => w.id === val)
                              if (item) {
                                setNewTargetAmount(String(item.targetPrice))
                                if (!newName) setNewName(item.title)
                              }
                            }
                          }}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-855 dark:text-white outline-none"
                        >
                          <option value="">Pilih...</option>
                          {newSyncType === "ACCOUNT" && (() => { if (typeof console !== 'undefined') console.log('[RENDER] NewGoal account dropdown', { count: accounts.length }); return null })()}
                          {newSyncType === "ACCOUNT" && accounts.map((a: any, idx: number) => {
                            if (typeof console !== 'undefined') console.log('[RENDER] NewGoalAccount', { index: idx, id: a?.id, name: a?.name, balance: a?.balance })
                            return <option key={a?.id || idx} value={a?.id || ''}>{a?.name || '—'} ({formatCurrency(a?.balance || 0)})</option>
                          })}
                          {newSyncType === "TRIP" && trips.map((t: any, idx: number) => {
                            if (typeof console !== 'undefined') console.log('[RENDER] NewGoalTrip', { index: idx, id: t?.id, title: t?.title, savedAmount: t?.savedAmount })
                            return <option key={t?.id || idx} value={t?.id || ''}>{t?.title || '—'} ({formatCurrency(t?.savedAmount || 0)})</option>
                          })}
                          {newSyncType === "WISHLIST" && wishlist.map((w: any, idx: number) => {
                            if (typeof console !== 'undefined') console.log('[RENDER] NewGoalWishlist', { index: idx, id: w?.id, title: w?.title, targetPrice: w?.targetPrice })
                            return <option key={w?.id || idx} value={w?.id || ''}>{w?.title || '—'} ({formatCurrency(w?.targetPrice || 0)})</option>
                          })}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">
                  {newCategory === "FINANCE" ? "Target Nominal Rupiah" : "Target Nominal Progress (%)"}
                </label>
                <input
                  type="number"
                  value={newTargetAmount}
                  onChange={(e) => setNewTargetAmount(e.target.value)}
                  disabled={newCategory === "FINANCE" && newSyncType === "WISHLIST"}
                  placeholder={newCategory === "FINANCE" ? "Contoh: 15000000" : "100"}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-855 dark:text-white placeholder-zinc-400 outline-none disabled:opacity-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu (Opsional)</label>
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none"
                />
              </div>

              <div className="space-y-1.5 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450 block">Foto Dokumentasi Perjuangan (Opsional)</label>
                <div className="flex items-center gap-3">
                  {newImageUrl ? (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-955 flex-shrink-0">
                      {/* Image: external URL, keeping img tag */}<img src={newImageUrl} className="w-full h-full object-cover" alt="Preview" />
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
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450 block">Kata-kata Motivasi (Opsional)</label>
                <textarea
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  placeholder="Tulis kutipan pembakar semangat Anda..."
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-855 dark:text-white outline-none min-h-[60px] resize-none"
                />
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-450">Detail Sasaran (Milestones)</label>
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
                    className="nx-btn-primary-solid text-white rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer"
                  >
                    Tambah
                  </button>
                </div>

                {newMilestones.length > 0 && (
                  <div className="space-y-1.5 pt-1.5 max-h-36 overflow-y-auto pr-1">
                    {newMilestones.map((m, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 p-2 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80">
                        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-305">{m}</span>
                        <button
                          type="button"
                          onClick={() => setNewMilestones(newMilestones.filter((_, i) => i !== idx))}
                          className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl py-3 text-xs font-bold transition-all"
              >
                Batal
              </button>
              <button
                onClick={onAddGoal}
                disabled={!newName || (newCategory === "FINANCE" && newSyncType !== "WISHLIST" && !newTargetAmount)}
                className="flex-1 nx-btn-primary-solid disabled:bg-zinc-250 dark:disabled:bg-zinc-800 disabled:text-zinc-450 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Simpan Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  )
}
