"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Copy, CheckCircle2, Upload } from "lucide-react"
import { Goal } from "@/types"
import { apiClient } from "@/lib/api-client"
import GoalShareCard from "@/components/GoalShareCard"

interface GoalShareDialogProps {
  goal: Goal | null
  onClose: () => void
  shareFormat: "story" | "feed"
  setShareFormat: (v: "story" | "feed") => void
  isDownloading: boolean
  copiedShareLink: boolean
  onCopyLink: () => void
  onDownloadStory: (goal: Goal) => void
  onDownloadFeed: (goal: Goal) => void
  onUpdateGoal: (id: string, updates: Partial<Goal>) => void
  onCompressAndSetImage: (file: File, callback: (base64: string) => void) => void
  onUpdateShareModalGoal: (goal: Goal) => void
  progress: number
  currentUser: any
}

export default function GoalShareDialog({
  goal,
  onClose,
  shareFormat,
  setShareFormat,
  isDownloading,
  copiedShareLink,
  onCopyLink,
  onDownloadStory,
  onDownloadFeed,
  onUpdateGoal,
  onCompressAndSetImage,
  onUpdateShareModalGoal,
  progress,
  currentUser,
}: GoalShareDialogProps) {
  if (!goal) return null

  const syncSharedGoal = (sharePayload: Record<string, unknown>) => {
    void apiClient.post("/api/public-shares", {
      resourceType: "GOAL",
      resourceId: goal.id,
      title: goal.title,
      owner: currentUser?.username || "user_nexai",
      payload: sharePayload,
    })
  }

  const handleQuoteChange = (val: string) => {
    const updatedGoal = { ...goal, quote: val }
    onUpdateShareModalGoal(updatedGoal)
    onUpdateGoal(goal.id, { quote: val })

    const sharePayload = {
      id: updatedGoal.id,
      name: updatedGoal.title,
      targetAmount: updatedGoal.targetValue,
      currentAmount: updatedGoal.currentValue,
      category: updatedGoal.category,
      color: updatedGoal.color,
      deadline: updatedGoal.targetDate,
      milestones: updatedGoal.milestones || [],
      username: currentUser?.username || "user_nexai",
      imageUrl: updatedGoal.imageUrl,
      quote: val,
      completedAt: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
    }
    syncSharedGoal(sharePayload)
  }

  const handleRemoveImage = () => {
    const updatedGoal = { ...goal, imageUrl: "" }
    onUpdateShareModalGoal(updatedGoal)
    onUpdateGoal(goal.id, { imageUrl: "" })

    const sharePayload = {
      id: updatedGoal.id,
      name: updatedGoal.title,
      targetAmount: updatedGoal.targetValue,
      currentAmount: updatedGoal.currentValue,
      category: updatedGoal.category,
      color: updatedGoal.color,
      deadline: updatedGoal.targetDate,
      milestones: updatedGoal.milestones || [],
      username: currentUser?.username || "user_nexai",
      imageUrl: "",
      quote: updatedGoal.quote,
      completedAt: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
    }
    syncSharedGoal(sharePayload)
  }

  const handleUploadImage = (file: File) => {
    onCompressAndSetImage(file, (base64: string) => {
      const updatedGoal = { ...goal, imageUrl: base64 }
      onUpdateShareModalGoal(updatedGoal)
      onUpdateGoal(goal.id, { imageUrl: base64 })

      const sharePayload = {
        id: updatedGoal.id,
        name: updatedGoal.title,
        targetAmount: updatedGoal.targetValue,
        currentAmount: updatedGoal.currentValue,
        category: updatedGoal.category,
        color: updatedGoal.color,
        deadline: updatedGoal.targetDate,
        milestones: updatedGoal.milestones || [],
        username: currentUser?.username || "user_nexai",
        imageUrl: base64,
        quote: updatedGoal.quote,
        completedAt: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric"
        })
      }
      if (typeof window !== "undefined") {
        localStorage.setItem(`shared_goal_${updatedGoal.id}`, JSON.stringify(sharePayload))
      }
      syncSharedGoal(sharePayload)
    })
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-3xl rounded-3xl p-6 shadow-2xl space-y-4"
        >
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
            <h3 className="text-xs font-black uppercase text-zinc-400 dark:text-zinc-550 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-violet-550" /> Social Share Generator
            </h3>
            <button
              onClick={onClose}
              className="text-xs font-bold text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
            >
              Tutup
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-2xl gap-1">
                  <button
                    onClick={() => setShareFormat("story")}
                    className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                      shareFormat === "story"
                        ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                        : "text-zinc-455 hover:text-zinc-655 dark:hover:text-zinc-350"
                    }`}
                  >
                    Format Story (9:16)
                  </button>
                  <button
                    onClick={() => setShareFormat("feed")}
                    className={`flex-1 py-1.5 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer ${
                      shareFormat === "feed"
                        ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                        : "text-zinc-455 hover:text-zinc-655 dark:hover:text-zinc-350"
                    }`}
                  >
                    Format Feed (4:5)
                  </button>
                </div>

                <div className="flex justify-center items-center py-4 bg-zinc-50 dark:bg-zinc-955/40 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/40">
                  <div
                    className={`relative shadow-lg border border-zinc-200 dark:border-zinc-850 rounded-2xl overflow-hidden transition-all duration-300 ${
                      shareFormat === "story" ? "w-[170px] aspect-[9/16]" : "w-[170px] aspect-[4/5]"
                    }`}
                  >
                    <GoalShareCard
                      goalName={goal.title}
                      category={goal.category || "FINANCE"}
                      targetAmount={goal.targetValue}
                      currentAmount={goal.currentValue}
                      percentage={progress}
                      color={goal.color}
                      mode={shareFormat}
                      imageUrl={goal.imageUrl}
                      quote={goal.quote}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-2">
                <button
                  onClick={() => shareFormat === "story" ? onDownloadStory(goal) : onDownloadFeed(goal)}
                  disabled={isDownloading}
                  className="w-full py-2.5 nx-btn-primary nx-btn-primary-glow disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  {isDownloading ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  )}
                  <span>{isDownloading ? "Mengunduh..." : `Unduh Gambar`}</span>
                </button>

                <button
                  onClick={onCopyLink}
                  className="w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-800 dark:text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedShareLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedShareLink ? "Link Disalin!" : "Salin Link Target"}</span>
                </button>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4 border-t md:border-t-0 md:border-l border-zinc-100 dark:border-zinc-800 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Kustomisasi Tampilan Card
                </h4>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500 block">
                    Kata-kata Motivasi
                  </label>
                  <textarea
                    value={goal.quote || ""}
                    onChange={(e) => handleQuoteChange(e.target.value)}
                    placeholder="Disiplin hari ini adalah kebebasan di masa depan..."
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-white outline-none min-h-[90px] resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-500 block">
                    Foto Perjuangan (Opsional)
                  </label>
                  <div className="flex items-center gap-3">
                    {goal.imageUrl ? (
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-955 flex-shrink-0">
                        {/* Image: external URL, keeping img tag */}<img src={goal.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[9px] font-bold transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <label className="w-14 h-14 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                        <Upload className="w-4 h-4" />
                        <span className="text-[7px] font-bold mt-0.5">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) {
                              handleUploadImage(file)
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                    )}
                    <div className="flex-1">
                      <div className="text-[8px] text-zinc-455 dark:text-zinc-500 font-semibold leading-normal">
                        Pilih file gambar dari penyimpanan perangkat Anda (JPEG/PNG).
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-[9px] leading-relaxed text-zinc-500 dark:text-zinc-400 font-semibold mt-4">
                💡 <span className="text-zinc-800 dark:text-white font-bold">Instan & Sinkron:</span> Setiap perubahan detail visual (quote / foto) akan disimpan ke database Anda dan secara instan memperbarui tampilan kartu serta link publik!
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
