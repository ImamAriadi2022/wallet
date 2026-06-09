"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import {
  Landmark,
  PiggyBank,
  Plus,
  Minus,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Banknote,
  ArrowUpCircle,
  ArrowDownCircle,
  Send,
} from "lucide-react"

type ActiveModal = "setor" | "tarik" | "transfer-investasi" | null

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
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

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const SAVINGS_GOAL_TARGET = 50000000

const TabunganPage = () => {
  const { accounts, transactions, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [saving, setSaving] = useState(false)

  const savingsAccounts = useMemo(
    () => accounts.filter((a) => a.type === "DIGITAL_SAVINGS"),
    [accounts]
  )

  const totalSavings = useMemo(
    () => savingsAccounts.reduce((sum, a) => sum + a.balance, 0),
    [savingsAccounts]
  )

  const savingsIds = useMemo(
    () => new Set(savingsAccounts.map((a) => a.id)),
    [savingsAccounts]
  )

  const investmentAccounts = useMemo(
    () => accounts.filter((a) => a.type === "CRYPTO" || a.type === "US_STOCK"),
    [accounts]
  )

  const recentTransactions = useMemo(
    () => transactions
      .filter((t) => savingsIds.has(t.accountId))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 10),
    [transactions, savingsIds]
  )

  const savingsProgress = (totalSavings / SAVINGS_GOAL_TARGET) * 100

  const [formSetor, setFormSetor] = useState({ accountId: "", amount: "", notes: "" })
  const [formTarik, setFormTarik] = useState({ accountId: "", amount: "", notes: "" })
  const [formTransfer, setFormTransfer] = useState({ sourceId: "", destId: "", amount: "", notes: "" })

  const resetFormSetor = () => {
    setFormSetor({
      accountId: savingsAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const resetFormTarik = () => {
    setFormTarik({
      accountId: savingsAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const resetFormTransfer = () => {
    setFormTransfer({
      sourceId: savingsAccounts[0]?.id || "",
      destId: investmentAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const openModal = (type: ActiveModal) => {
    if (type === "setor") resetFormSetor()
    if (type === "tarik") resetFormTarik()
    if (type === "transfer-investasi") resetFormTransfer()
    setActiveModal(type)
  }

  const handleSetor = async () => {
    if (!formSetor.accountId || !formSetor.amount) return
    setSaving(true)

    const amount = Number(formSetor.amount)
    const account = accounts.find((a) => a.id === formSetor.accountId)

    if (account) {
      updateAccountBalance(formSetor.accountId, account.balance + amount)
    }

    addTransaction({
      id: genId(),
      accountId: formSetor.accountId,
      title: "Setor Tabungan",
      amount,
      type: "INCOME",
      date: new Date().toISOString().slice(0, 10),
      notes: formSetor.notes || undefined,
    })

    setSaving(false)
    setActiveModal(null)
  }

  const handleTarik = async () => {
    if (!formTarik.accountId || !formTarik.amount) return
    setSaving(true)

    const amount = Number(formTarik.amount)
    const account = accounts.find((a) => a.id === formTarik.accountId)

    if (account) {
      updateAccountBalance(formTarik.accountId, account.balance - amount)
    }

    addTransaction({
      id: genId(),
      accountId: formTarik.accountId,
      title: "Tarik Tabungan",
      amount,
      type: "EXPENSE",
      date: new Date().toISOString().slice(0, 10),
      notes: formTarik.notes || undefined,
    })

    setSaving(false)
    setActiveModal(null)
  }

  const handleTransferInvestasi = async () => {
    if (!formTransfer.sourceId || !formTransfer.destId || !formTransfer.amount) return
    setSaving(true)

    const amount = Number(formTransfer.amount)
    const source = accounts.find((a) => a.id === formTransfer.sourceId)
    const dest = accounts.find((a) => a.id === formTransfer.destId)

    if (source) {
      updateAccountBalance(formTransfer.sourceId, source.balance - amount)
    }
    if (dest) {
      updateAccountBalance(formTransfer.destId, dest.balance + amount)
    }

    addTransaction({
      id: genId(),
      accountId: formTransfer.sourceId,
      title: `Transfer ke Investasi (${dest?.name || "Akun Investasi"})`,
      amount,
      type: "TRANSFER",
      date: new Date().toISOString().slice(0, 10),
      notes: formTransfer.notes || undefined,
    })

    setSaving(false)
    setActiveModal(null)
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Tabungan
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola tabungan bank digital
          </p>
        </div>
      </motion.div>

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
            {savingsAccounts.length} rekening tabungan
          </p>
        </div>
      </motion.div>

      {/* OVERALL SAVINGS PROGRESS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
      >
        <div className="flex items-center gap-2 mb-3">
          <PiggyBank className="w-5 h-5 text-orange-500" />
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Progress Tabungan</h3>
        </div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-zinc-500">Target: {formatCurrency(SAVINGS_GOAL_TARGET)}</span>
          <span className="font-bold text-zinc-900 dark:text-white">{savingsProgress.toFixed(1)}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(savingsProgress, 100)}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
          />
        </div>
        <p className="text-[10px] text-zinc-400 mt-2">
          Terkumpul {formatCurrency(totalSavings)} dari target {formatCurrency(SAVINGS_GOAL_TARGET)}
        </p>
      </motion.div>

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => openModal("setor")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Setor Tabungan</span>
        </button>
        <button
          onClick={() => openModal("tarik")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-red-600/20"
        >
          <Minus className="w-4 h-4" />
          <span>Tarik Tabungan</span>
        </button>
        <button
          onClick={() => openModal("transfer-investasi")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-violet-600/20"
        >
          <TrendingUp className="w-4 h-4" />
          <span>Transfer ke Investasi</span>
        </button>
      </motion.div>

      {/* SAVINGS ACCOUNT CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savingsAccounts.map((account) => {
          const accountTx = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 4)

          const accountProgress = (account.balance / SAVINGS_GOAL_TARGET) * 100

          return (
            <motion.div
              key={account.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  >
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{account.name}</h3>
                    <p className="text-[10px] text-zinc-400">{account.institution || "Bank Digital"}</p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                  Saldo
                </p>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </p>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="text-zinc-400">Progress tabungan</span>
                  <span className="font-bold text-zinc-600 dark:text-zinc-400">{accountProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(accountProgress, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                    Transaksi Terbaru
                  </span>
                  {accountTx.length > 0 && (
                    <span className="text-[10px] text-zinc-400">{accountTx.length} transaksi</span>
                  )}
                </div>
                {accountTx.length === 0 ? (
                  <p className="text-xs text-zinc-400 text-center py-3">Belum ada transaksi</p>
                ) : (
                  <div className="space-y-2">
                    {accountTx.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-3 py-2 border border-zinc-100 dark:border-zinc-800/50"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                              t.type === "INCOME"
                                ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                                : t.type === "EXPENSE"
                                  ? "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                                  : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                            }`}
                          >
                            {t.type === "INCOME" ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t.title}</p>
                            <p className="text-[9px] text-zinc-400">{formatShortDate(t.date)}</p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-extrabold ${
                            t.type === "INCOME"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : t.type === "EXPENSE"
                                ? "text-red-600 dark:text-red-400"
                                : "text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {t.type === "INCOME" ? "+" : t.type === "EXPENSE" ? "-" : "↔"}
                          {formatCurrency(t.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* RECENT TRANSACTIONS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Banknote className="w-4 h-4 text-orange-500" />
            Riwayat Transaksi Tabungan
          </h3>
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
            {recentTransactions.length} transaksi
          </span>
        </div>
        {recentTransactions.length === 0 ? (
          <p className="text-xs text-zinc-400 text-center py-8">Belum ada transaksi</p>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((t) => {
              const account = accounts.find((a) => a.id === t.accountId)
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-4 py-3 border border-zinc-100 dark:border-zinc-800/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        t.type === "INCOME"
                          ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : t.type === "EXPENSE"
                            ? "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                            : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      {t.type === "INCOME" ? (
                        <ArrowUpCircle className="w-4 h-4" />
                      ) : t.type === "EXPENSE" ? (
                        <ArrowDownCircle className="w-4 h-4" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{t.title}</p>
                      <p className="text-[10px] text-zinc-400">
                        {formatShortDate(t.date)} &middot; {account?.name || "—"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-extrabold ${
                      t.type === "INCOME"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : t.type === "EXPENSE"
                          ? "text-red-600 dark:text-red-400"
                          : "text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {t.type === "INCOME" ? "+" : t.type === "EXPENSE" ? "-" : "↔"}
                    {formatCurrency(t.amount)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </motion.div>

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
                        Tambah saldo tabungan bank digital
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
                      Akun Tujuan
                    </label>
                    <select
                      value={formSetor.accountId}
                      onChange={(e) => setFormSetor({ ...formSetor, accountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun</option>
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
                    disabled={saving || !formSetor.accountId || !formSetor.amount}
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
                        Tarik saldo dari tabungan bank digital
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
                      Akun Sumber
                    </label>
                    <select
                      value={formTarik.accountId}
                      onChange={(e) => setFormTarik({ ...formTarik, accountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun</option>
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
                    disabled={saving || !formTarik.accountId || !formTarik.amount}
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

      {/* MODAL TRANSFER KE INVESTASI */}
      <AnimatePresence>
        {activeModal === "transfer-investasi" && (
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
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Transfer ke Investasi
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Pindahkan dana tabungan ke investasi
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
                      Dari Tabungan
                    </label>
                    <select
                      value={formTransfer.sourceId}
                      onChange={(e) => setFormTransfer({ ...formTransfer, sourceId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun tabungan</option>
                      {savingsAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Ke Investasi
                    </label>
                    <select
                      value={formTransfer.destId}
                      onChange={(e) => setFormTransfer({ ...formTransfer, destId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun investasi</option>
                      {investmentAccounts.map((a) => (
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
                      value={formTransfer.amount}
                      onChange={(e) => setFormTransfer({ ...formTransfer, amount: e.target.value })}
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
                      value={formTransfer.notes}
                      onChange={(e) => setFormTransfer({ ...formTransfer, notes: e.target.value })}
                      placeholder="Contoh: Investasi bulanan"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTransferInvestasi}
                    disabled={saving || !formTransfer.sourceId || !formTransfer.destId || !formTransfer.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <TrendingUp className="w-4 h-4" />
                        <span>Transfer Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default TabunganPage
