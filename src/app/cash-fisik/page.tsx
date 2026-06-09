"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import {
  Wallet,
  Plus,
  Minus,
  ArrowRightLeft,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Banknote,
  Landmark,
  ArrowUpCircle,
  ArrowDownCircle,
  Send,
} from "lucide-react"

type ActiveModal = "tambah-saldo" | "tarik-tunai" | "transfer" | null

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

const CashFisikPage = () => {
  const { accounts, transactions, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [saving, setSaving] = useState(false)

  const cashAccounts = useMemo(
    () => accounts.filter((a) => a.type === "PHYSICAL_CASH"),
    [accounts]
  )

  const totalCash = useMemo(
    () => cashAccounts.reduce((sum, a) => sum + a.balance, 0),
    [cashAccounts]
  )

  const cashAccountIds = useMemo(
    () => new Set(cashAccounts.map((a) => a.id)),
    [cashAccounts]
  )

  const recentTransactions = useMemo(
    () => transactions
      .filter((t) => cashAccountIds.has(t.accountId))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 10),
    [transactions, cashAccountIds]
  )

  const digitalAccounts = useMemo(
    () => accounts.filter((a) =>
      a.type === "DIGITAL_BALANCE" || a.type === "DIGITAL_SAVINGS"
    ),
    [accounts]
  )

  const [form1, setForm1] = useState({ accountId: "", amount: "", notes: "" })
  const [form2, setForm2] = useState({ accountId: "", amount: "", notes: "" })
  const [form3, setForm3] = useState({ sourceId: "", destId: "", amount: "", notes: "" })

  const resetForm1 = () => {
    setForm1({
      accountId: cashAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const resetForm2 = () => {
    setForm2({
      accountId: cashAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const resetForm3 = () => {
    setForm3({
      sourceId: cashAccounts[0]?.id || "",
      destId: digitalAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const openModal = (type: ActiveModal) => {
    if (type === "tambah-saldo") resetForm1()
    if (type === "tarik-tunai") resetForm2()
    if (type === "transfer") resetForm3()
    setActiveModal(type)
  }

  const handleTambahSaldo = async () => {
    if (!form1.accountId || !form1.amount) return
    setSaving(true)

    const amount = Number(form1.amount)
    const account = accounts.find((a) => a.id === form1.accountId)
    if (account) {
      updateAccountBalance(form1.accountId, account.balance + amount)
    }

    addTransaction({
      id: genId(),
      accountId: form1.accountId,
      title: "Tambah Saldo Fisik",
      amount,
      type: "INCOME",
      date: new Date().toISOString().slice(0, 10),
      notes: form1.notes || undefined,
    })

    setSaving(false)
    setActiveModal(null)
  }

  const handleTarikTunai = async () => {
    if (!form2.accountId || !form2.amount) return
    setSaving(true)

    const amount = Number(form2.amount)
    const account = accounts.find((a) => a.id === form2.accountId)
    if (account) {
      updateAccountBalance(form2.accountId, account.balance - amount)
    }

    addTransaction({
      id: genId(),
      accountId: form2.accountId,
      title: "Tarik Tunai Fisik",
      amount,
      type: "EXPENSE",
      date: new Date().toISOString().slice(0, 10),
      notes: form2.notes || undefined,
    })

    setSaving(false)
    setActiveModal(null)
  }

  const handleTransfer = async () => {
    if (!form3.sourceId || !form3.destId || !form3.amount) return
    setSaving(true)

    const amount = Number(form3.amount)
    const source = accounts.find((a) => a.id === form3.sourceId)
    const dest = accounts.find((a) => a.id === form3.destId)

    if (source) {
      updateAccountBalance(form3.sourceId, source.balance - amount)
    }
    if (dest) {
      updateAccountBalance(form3.destId, dest.balance + amount)
    }

    addTransaction({
      id: genId(),
      accountId: form3.sourceId,
      title: `Transfer ke ${dest?.name || "Akun Lain"}`,
      amount,
      type: "TRANSFER",
      date: new Date().toISOString().slice(0, 10),
      notes: form3.notes || undefined,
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
            Cash Fisik
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola uang tunai fisik
          </p>
        </div>
      </motion.div>

      {/* TOTAL CASH HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-green-800 text-white p-6 md:p-8 shadow-xl shadow-emerald-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-emerald-200 uppercase tracking-wider">
            Total Cash Fisik
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalCash)}
          </h1>
          <p className="text-emerald-200/80 text-sm mt-1">
            {cashAccounts.length} akun fisik aktif
          </p>
        </div>
      </motion.div>

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => openModal("tambah-saldo")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Saldo</span>
        </button>
        <button
          onClick={() => openModal("tarik-tunai")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-red-600/20"
        >
          <Minus className="w-4 h-4" />
          <span>Tarik Tunai</span>
        </button>
        <button
          onClick={() => openModal("transfer")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-violet-600/20"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Transfer</span>
        </button>
      </motion.div>

      {/* ACCOUNT CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cashAccounts.map((account) => {
          const accountTx = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 5)

          return (
            <motion.div
              key={account.id}
              variants={itemVariants}
              className="glass-card rounded-2xl p-6 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  >
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {account.name}
                    </h3>
                    <p className="text-[10px] text-zinc-400">Akun Fisik</p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  {formatCurrency(account.balance)}
                </span>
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
                  <p className="text-xs text-zinc-400 text-center py-4">Belum ada transaksi</p>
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
            <Banknote className="w-4 h-4 text-emerald-500" />
            Riwayat Transaksi Cash Fisik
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

      {/* MODAL TAMBAH SALDO */}
      <AnimatePresence>
        {activeModal === "tambah-saldo" && (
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
                        Tambah Saldo
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tambah uang tunai ke akun fisik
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
                      Akun
                    </label>
                    <select
                      value={form1.accountId}
                      onChange={(e) => setForm1({ ...form1, accountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun</option>
                      {cashAccounts.map((a) => (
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
                      value={form1.amount}
                      onChange={(e) => setForm1({ ...form1, amount: e.target.value })}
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
                      value={form1.notes}
                      onChange={(e) => setForm1({ ...form1, notes: e.target.value })}
                      placeholder="Contoh: Hasil jualan"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTambahSaldo}
                    disabled={saving || !form1.accountId || !form1.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Simpan Saldo</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                    <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                      <ArrowDownCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tarik Tunai
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tarik uang dari akun fisik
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
                      Akun
                    </label>
                    <select
                      value={form2.accountId}
                      onChange={(e) => setForm2({ ...form2, accountId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun</option>
                      {cashAccounts.map((a) => (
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
                      value={form2.amount}
                      onChange={(e) => setForm2({ ...form2, amount: e.target.value })}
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
                      value={form2.notes}
                      onChange={(e) => setForm2({ ...form2, notes: e.target.value })}
                      placeholder="Contoh: Belanja harian"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTarikTunai}
                    disabled={saving || !form2.accountId || !form2.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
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

      {/* MODAL TRANSFER */}
      <AnimatePresence>
        {activeModal === "transfer" && (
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
                      <ArrowRightLeft className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Transfer
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Pindahkan uang ke akun digital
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
                      Dari Akun
                    </label>
                    <select
                      value={form3.sourceId}
                      onChange={(e) => setForm3({ ...form3, sourceId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun sumber</option>
                      {cashAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Ke Akun
                    </label>
                    <select
                      value={form3.destId}
                      onChange={(e) => setForm3({ ...form3, destId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun tujuan</option>
                      {digitalAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          <Landmark className="w-4 h-4 inline" /> {a.name} — {formatCurrency(a.balance)}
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
                      value={form3.amount}
                      onChange={(e) => setForm3({ ...form3, amount: e.target.value })}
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
                      value={form3.notes}
                      onChange={(e) => setForm3({ ...form3, notes: e.target.value })}
                      placeholder="Contoh: Setor ke rekening"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTransfer}
                    disabled={saving || !form3.sourceId || !form3.destId || !form3.amount}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <ArrowRightLeft className="w-4 h-4" />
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

export default CashFisikPage
