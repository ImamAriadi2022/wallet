"use client"

import { motion, AnimatePresence } from "framer-motion"
import {
  Target, Heart, Monitor, Plane, Bike, Shield, Briefcase, GraduationCap,
  TrendingUp, Calendar, ChevronDown, ChevronUp, Link2, ListTodo, FolderKanban,
  CheckSquare, Sparkles, Edit2, Upload, X
} from "lucide-react"
import { Goal } from "@/types"
import { formatCurrency, formatDate } from "@/lib/formatter"
import GoalProgressBar from "./GoalProgressBar"
import GoalMilestones from "./GoalMilestones"

const iconMap: Record<string, React.ElementType> = {
  heart: Heart,
  monitor: Monitor,
  plane: Plane,
  bike: Bike,
  shield: Shield,
  target: Target,
  briefcase: Briefcase,
  graduation: GraduationCap,
}

interface GoalCardProps {
  goal: Goal & { currentAmount: number; targetAmount: number }
  isExpanded: boolean
  isFinancial: boolean
  progress: number
  remaining: number
  isDone: boolean
  relatedProjList: any[]
  relatedTaskList: any[]
  onToggleExpand: () => void
  onToggleMilestone: (goalId: string, milestoneId: string) => void
  onAddMilestone: (goalId: string) => void
  onDeleteMilestone: (goalId: string, milestoneId: string) => void
  onTriggerAIRoadmap: (goalId: string) => void
  onShareGoal: (goal: Goal) => void
  onUpdateGoal: (id: string, updates: Partial<Goal>) => void
  onCompressAndSetImage: (file: File, callback: (base64: string) => void) => void
  newMilestoneTitle: string
  setNewMilestoneTitle: (v: string) => void
  showProgressModal: string | null
  setShowProgressModal: (v: string | null) => void
  progressAmount: string
  setProgressAmount: (v: string) => void
  accounts: any[]
  trips: any[]
  wishlist: any[]
}

export default function GoalCard({
  goal,
  isExpanded,
  isFinancial,
  progress,
  remaining,
  isDone,
  relatedProjList,
  relatedTaskList,
  onToggleExpand,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onTriggerAIRoadmap,
  onShareGoal,
  onUpdateGoal,
  onCompressAndSetImage,
  newMilestoneTitle,
  setNewMilestoneTitle,
  showProgressModal,
  setShowProgressModal,
  progressAmount,
  setProgressAmount,
  accounts,
  trips,
  wishlist,
}: GoalCardProps) {
  const specificIcon = goal.icon ? iconMap[goal.icon] : Target
  const IconComponent = specificIcon || Target

  return (
    <div
      className={`bg-white dark:bg-zinc-900 rounded-3xl p-5 shadow-sm border transition-all flex flex-col justify-between space-y-4 relative ${
        isDone
          ? "border-emerald-200 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5"
          : "border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700"
      }`}
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner"
            style={{
              backgroundColor: `${goal.color || "#7c3aed"}15`,
              color: goal.color || "#7c3aed",
              borderColor: `${goal.color || "#7c3aed"}30`,
            }}
          >
            <IconComponent className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-zinc-105 dark:bg-zinc-950 border border-zinc-200 text-zinc-500">
              {goal.category || "FINANCIAL"}
            </span>
            <span className="text-xs font-black text-zinc-900 dark:text-white">
              {progress.toFixed(0)}%
            </span>
          </div>
        </div>

        <h3 className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
          {goal.name}
        </h3>
      </div>

      <GoalProgressBar progress={Math.max(0, Math.min(progress, 100))} color={goal.color || "#7c3aed"} />

      <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
        <div className="flex justify-between text-[10px]">
          <span className="text-zinc-400 font-semibold">Tercapai</span>
          <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
            {isFinancial ? formatCurrency(goal.currentAmount) : `${goal.currentAmount}%`}
          </span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span className="text-zinc-400 font-semibold">Sasaran</span>
          <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
            {isFinancial ? formatCurrency(goal.targetAmount) : `${goal.targetAmount}%`}
          </span>
        </div>
        {!isDone && (
          <div className="flex justify-between text-[10px]">
            <span className="text-zinc-400 font-semibold">Sisa</span>
            <span className="font-extrabold text-zinc-750 dark:text-zinc-300">
              {isFinancial ? formatCurrency(remaining) : `${remaining}%`}
            </span>
          </div>
        )}

        {goal.deadline && (
          <div className="flex items-center gap-1 text-[9px] text-zinc-400 mt-2.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span>Target: {formatDate(goal.deadline)}</span>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-850 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onToggleExpand}
            className="flex-1 py-1 text-[9px] font-black uppercase text-zinc-500 dark:text-zinc-400 hover:text-violet-500 flex items-center justify-center gap-1 transition-all"
          >
            <span>Milestones &amp; Hubungan ({ (goal.milestones || []).length })</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {isDone && (
            <button
              onClick={() => onShareGoal(goal)}
              className="px-3 py-1 text-[9px] font-black uppercase bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-405 border border-emerald-500/20 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
              <span>Pamerkan</span>
            </button>
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden space-y-4 pt-2"
            >
              <GoalMilestones
                milestones={goal.milestones || []}
                goalId={goal.id}
                onToggleMilestone={onToggleMilestone}
                onDeleteMilestone={onDeleteMilestone}
                onAddMilestone={onAddMilestone}
                onTriggerAIRoadmap={onTriggerAIRoadmap}
                newMilestoneTitle={newMilestoneTitle}
                setNewMilestoneTitle={setNewMilestoneTitle}
              />

              {isFinancial && (
                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2 text-[10px]">
                  <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-violet-500" /> Sinkronisasi Sumber Dana
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[7px] uppercase font-bold text-zinc-450 block mb-0.5">Tipe</label>
                      <select
                        value={goal.syncType || "MANUAL"}
                        onChange={(e) => {
                          const sType = e.target.value as Goal["syncType"] | "MANUAL"
                          onUpdateGoal(goal.id, { syncType: sType === "MANUAL" ? undefined : sType, syncId: undefined })
                        }}
                        className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white"
                      >
                        <option value="MANUAL">Manual (Tidak Sinkron)</option>
                        <option value="ACCOUNT">Tabungan (Rekening)</option>
                        <option value="TRIP">Rencana Travel (Trip)</option>
                        <option value="WISHLIST">Wishlist (Barang Impian)</option>
                      </select>
                    </div>
                    {goal.syncType && (
                      <div>
                        <label className="text-[7px] uppercase font-bold text-zinc-450 block mb-0.5">Sumber</label>
                        <select
                          value={goal.syncId || ""}
                          onChange={(e) => {
                            const sId = e.target.value
                            let targetAmount = goal.targetAmount
                            if (goal.syncType === "WISHLIST" && sId) {
                              const item = wishlist.find(w => w.id === sId)
                              if (item) targetAmount = item.estimatedPrice
                            }
                            onUpdateGoal(goal.id, { syncId: sId, targetAmount })
                          }}
                          className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white"
                        >
                          <option value="">Pilih Sumber...</option>
                          {goal.syncType === "ACCOUNT" && accounts.map((a: any, idx: number) => (
                            <option key={a?.id || idx} value={a?.id || ''}>{a?.name || '—'} ({formatCurrency(a?.balance || 0)})</option>
                          ))}
                          {goal.syncType === "TRIP" && trips.map((t: any, idx: number) => (
                            <option key={t?.id || idx} value={t?.id || ''}>{t?.name || '—'} ({formatCurrency(t?.savings || 0)})</option>
                          ))}
                          {goal.syncType === "WISHLIST" && wishlist.map((w: any, idx: number) => (
                            <option key={w?.id || idx} value={w?.id || ''}>{w?.name || '—'} ({formatCurrency(w?.estimatedPrice || 0)})</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-2">
                <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                  <Link2 className="w-3 h-3 text-pink-500" /> Item Terkait Workspace
                </span>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <span className="text-[7px] uppercase font-bold text-zinc-450 block">Proyek</span>
                    {relatedProjList.length === 0 ? (
                      <span className="text-[9px] text-zinc-400 italic">Tidak ada proyek terkait</span>
                    ) : (
                      relatedProjList.map((p: any) => (
                        <div key={p.id} className="flex items-center gap-1 text-[9px] font-bold text-zinc-600 dark:text-zinc-350">
                          <FolderKanban className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{p.title}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[7px] uppercase font-bold text-zinc-450 block">Tugas</span>
                    {relatedTaskList.length === 0 ? (
                      <span className="text-[9px] text-zinc-400 italic">Tidak ada tugas terkait</span>
                    ) : (
                      relatedTaskList.map((t: any) => (
                        <div key={t.id} className="flex items-center gap-1 text-[9px] font-bold text-zinc-600 dark:text-zinc-350">
                          <ListTodo className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{t.title}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl space-y-3">
                <span className="text-[8px] font-black uppercase text-zinc-400 tracking-wider flex items-center gap-1">
                  <Edit2 className="w-3 h-3 text-amber-500" /> Edit Cerita &amp; Foto Perjuangan
                </span>
                <div className="space-y-2 text-[10px]">
                  <div className="space-y-1">
                    <label className="text-[7px] uppercase font-bold text-zinc-450 block">Foto Dokumentasi Perjuangan</label>
                    <div className="flex items-center gap-2">
                      {goal.imageUrl ? (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 flex-shrink-0">
                          <img src={goal.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                          <button
                            type="button"
                            onClick={() => onUpdateGoal(goal.id, { imageUrl: "" })}
                            className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center text-white text-[8px] font-bold transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : (
                        <label className="w-10 h-10 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-violet-500 bg-zinc-50 dark:bg-zinc-955 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-550 cursor-pointer transition-colors flex-shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span className="text-[6px] font-bold mt-0.5">Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                onCompressAndSetImage(file, (base64) => {
                                  onUpdateGoal(goal.id, { imageUrl: base64 })
                                })
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                      <div className="flex-1">
                        <div className="text-[8px] text-zinc-455 dark:text-zinc-500 font-semibold">
                          Upload dari perangkat Anda (format JPEG/PNG).
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[7px] uppercase font-bold text-zinc-450 block">Kata-kata Motivasi / Catatan</label>
                    <textarea
                      value={goal.quote || ""}
                      onChange={(e) => onUpdateGoal(goal.id, { quote: e.target.value })}
                      placeholder="Tulis kutipan pembakar semangat Anda..."
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-lg px-2 py-1 text-[10px] font-medium outline-none text-zinc-800 dark:text-white min-h-[50px] resize-none"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!isDone && isFinancial && (!goal.milestones || goal.milestones.length === 0) && !goal.syncType && (
        <button
          onClick={() => {
            setShowProgressModal(goal.id)
            setProgressAmount("")
          }}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-300 text-xs font-bold transition-all mt-2 active:scale-95 shadow-sm"
        >
          <TrendingUp className="w-3.5 h-3.5 text-zinc-500" />
          <span>Update Progress</span>
        </button>
      )}
    </div>
  )
}
