"use client"

import { motion } from "framer-motion"
import { Target, Plus, Minus, Pencil, Trash2, PiggyBank, Sparkles, Banknote, Wallet, TrendingUp, BarChart3, Bitcoin } from "lucide-react"
import type { Account, Transaction, Goal } from "@/types"
import { formatCurrency } from "@/lib/formatter"

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
}

interface SavingsStatsCardsProps {
  goals: Goal[]
  accounts: Account[]
  transactions: Transaction[]
  totalSavings: number
  onSetor: (goalId: string, accountId: string) => void
  onTarik: (goalId: string, accountId: string) => void
  onEditGoal: (goal: Goal) => void
  onDeleteGoal: (goal: Goal) => void
  onCreateGoal: () => void
}

const savingsTypeMeta: Record<string, { label: string; icon: React.ReactNode }> = {
  FISIK: { label: "Fisik", icon: <Banknote className="w-3 h-3" /> },
  SALDO: { label: "Saldo", icon: <Wallet className="w-3 h-3" /> },
  REKSA_DANA: { label: "Reksadana", icon: <TrendingUp className="w-3 h-3" /> },
  SAHAM: { label: "Saham", icon: <BarChart3 className="w-3 h-3" /> },
  CRYPTO: { label: "Crypto", icon: <Bitcoin className="w-3 h-3" /> },
}

export default function SavingsStatsCards({
  goals,
  accounts,
  transactions,
  totalSavings,
  onSetor,
  onTarik,
  onEditGoal,
  onDeleteGoal,
  onCreateGoal,
}: SavingsStatsCardsProps) {
  const activeGoals = goals.filter((g) => g.status !== "COMPLETED" && g.status !== "CANCELLED")
  const totalTarget = activeGoals.reduce((s, g) => s + g.targetValue, 0)
  const totalTerkumpul = activeGoals.reduce((s, g) => s + g.currentValue, 0)
  const overallProgress = totalTarget > 0 ? (totalTerkumpul / totalTarget) * 100 : 0

  return (
    <>
      {/* TOTAL SAVINGS HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-600 to-amber-800 text-white p-6 md:p-8 shadow-xl shadow-orange-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-orange-200 uppercase tracking-wider">
            Total Tabungan
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalSavings)}
          </h1>
          <p className="text-orange-200/80 text-sm mt-1">
            {activeGoals.length} target aktif
          </p>

          {activeGoals.length > 0 && (
            <div className="mt-6 pt-6 border-t border-orange-400/30">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-orange-200" />
                <span className="text-xs font-bold text-orange-200 uppercase tracking-wider">
                  Ringkasan Target
                </span>
              </div>
              <div className="flex gap-6 mb-3">
                <div>
                  <p className="text-[10px] font-semibold text-orange-300 uppercase tracking-wider">Target</p>
                  <p className="text-lg font-extrabold tracking-tight">{formatCurrency(totalTarget)}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-orange-300 uppercase tracking-wider">Terkumpul</p>
                  <p className="text-lg font-extrabold tracking-tight">{formatCurrency(totalTerkumpul)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 rounded-full bg-orange-950/40 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(overallProgress, 100)}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="h-full rounded-full bg-white"
                  />
                </div>
                <span className="text-sm font-black text-white">{overallProgress.toFixed(1)}%</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* GOAL CARDS */}
      {goals.length === 0 ? (
        <motion.div variants={itemVariants}>
          <div className="glass-card rounded-2xl p-8 text-center border border-dashed border-zinc-300 dark:border-zinc-700">
            <Sparkles className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
              Belum ada target tabungan
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
              Buat target untuk mulai menabung
            </p>
            <button
              onClick={onCreateGoal}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-500 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Buat Target Baru
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const linkedAccount = accounts.find((a) => a.id === goal.linkedAccountId)
            const balance = goal.currentValue
            const progress = goal.targetValue > 0 ? (balance / goal.targetValue) * 100 : 0
            const remaining = Math.max(0, goal.targetValue - balance)
            const isDone = balance >= goal.targetValue
            const isActive = goal.status !== "COMPLETED" && goal.status !== "CANCELLED"

            const accountTx = transactions
              .filter((t) => t.accountId === linkedAccount?.id || t.toAccountId === linkedAccount?.id)
              .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
              .slice(0, 3)

            return (
              <motion.div
                key={goal.id}
                variants={itemVariants}
                className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${goal.color || "#7c3aed"}18`, color: goal.color || "#7c3aed" }}
                    >
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{goal.title}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {goal.savingsType && savingsTypeMeta[goal.savingsType] && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded-md">
                            {savingsTypeMeta[goal.savingsType].icon}
                            {savingsTypeMeta[goal.savingsType].label}
                          </span>
                        )}
                        {linkedAccount && (
                          <span className="text-[10px] text-zinc-400">
                            {formatCurrency(balance)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black text-zinc-500">{progress.toFixed(0)}%</span>
                    <button onClick={() => onEditGoal(goal)}
                      className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
                      title="Edit target"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => onDeleteGoal(goal)}
                      className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center transition-colors"
                      title="Hapus target"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: goal.color || "#7c3aed" }}
                  />
                </div>

                {/* Stats */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-400">Terkumpul</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(balance)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-400">Target</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatCurrency(goal.targetValue)}</span>
                  </div>
                  {!isDone && isActive && (
                    <div className="flex justify-between text-[11px]">
                      <span className="text-zinc-400">Sisa</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">{formatCurrency(remaining)}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {isActive && !isDone ? (
                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={() => onSetor(goal.id, linkedAccount?.id || "")}
                      disabled={!linkedAccount}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-bold rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Setor
                    </button>
                    <button
                      onClick={() => onTarik(goal.id, linkedAccount?.id || "")}
                      disabled={!linkedAccount}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 text-[11px] font-bold rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                      Tarik
                    </button>
                  </div>
                ) : isDone && (
                  <div className="w-full py-2 text-[11px] font-bold rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-center flex items-center justify-center gap-1.5 mb-3">
                    <PiggyBank className="w-3 h-3" />
                    Tercapai!
                  </div>
                )}

                {!isActive && (
                  <div className="w-full py-2 text-[11px] font-bold rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 text-center mb-3">
                    {goal.status === "COMPLETED" ? "Selesai" : "Dibatalkan"}
                  </div>
                )}

                {/* Recent transactions */}
                {accountTx.length > 0 && (
                  <div className="border-t border-zinc-100 dark:border-zinc-800 pt-3 mt-1">
                    <div className="space-y-1.5">
                      {accountTx.map((t) => (
                        <div key={t.id} className="flex items-center justify-between text-[10px]">
                          <span className="text-zinc-400 truncate">{t.description}</span>
                          <span className={`font-bold ${t.toAccountId === linkedAccount?.id ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                            {t.toAccountId === linkedAccount?.id ? "+" : "-"}{formatCurrency(t.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </motion.div>
      )}
    </>
  )
}
