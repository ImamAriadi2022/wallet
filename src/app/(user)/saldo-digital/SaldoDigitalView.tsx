"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import {
  Smartphone,
  Plus,
  ArrowRightLeft,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  Send,
} from "lucide-react"

type ActiveModal = "tambah-akun" | "transfer" | null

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

const COLOR_OPTIONS = [
  { label: "Biru DANA", value: "#0086d6" },
  { label: "Hijau GoPay", value: "#00a13d" },
  { label: "Ungu OVO", value: "#5722b4" },
  { label: "Merah ShopeePay", value: "#ee4d2d" },
  { label: "Violet", value: "#7c3aed" },
  { label: "Emas", value: "#f59e0b" },
  { label: "Pink", value: "#ec4899" },
  { label: "Teal", value: "#14b8a6" },
]

const SaldoDigitalView = () => {
  const { accounts, transactions, addAccount, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [saving, setSaving] = useState(false)

  const digitalAccounts = useMemo(
    () => accounts.filter((a) => a.type === "DIGITAL_BALANCE"),
    [accounts]
  )

  const totalDigital = useMemo(
    () => digitalAccounts.reduce((sum, a) => sum + a.balance, 0),
    [digitalAccounts]
  )

  const digitalIds = useMemo(
    () => new Set(digitalAccounts.map((a) => a.id)),
    [digitalAccounts]
  )

  const recentTransactions = useMemo(
    () => transactions
      .filter((t) => digitalIds.has(t.accountId))
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
      .slice(0, 10),
    [transactions, digitalIds]
  )

  const [formTambah, setFormTambah] = useState({ name: "", initialBalance: "", color: "#7c3aed" })
  const [formTransfer, setFormTransfer] = useState({ sourceId: "", destId: "", amount: "", notes: "" })

  const resetFormTambah = () => {
    setFormTambah({ name: "", initialBalance: "", color: "#7c3aed" })
  }

  const resetFormTransfer = () => {
    setFormTransfer({
      sourceId: digitalAccounts[0]?.id || "",
      destId: digitalAccounts[1]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const openModal = (type: ActiveModal) => {
    if (type === "tambah-akun") resetFormTambah()
    if (type === "transfer") resetFormTransfer()
    setActiveModal(type)
  }

  const handleTambahAkun = async () => {
    if (!formTambah.name || !formTambah.initialBalance) return
    setSaving(true)

    const initialBalance = Number(formTambah.initialBalance)

    addAccount({
      id: genId(),
      userId: "",
      name: formTambah.name,
      type: "DIGITAL_BALANCE",
      balance: initialBalance,
      currency: "IDR",
      color: formTambah.color,
      icon: "wallet",
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    if (initialBalance > 0) {
      addTransaction({
        id: genId(),
        userId: '',
        accountId: formTambah.name,
        category: 'Saldo Awal',
        description: `Saldo Awal ${formTambah.name}`,
        amount: initialBalance,
        type: "INCOME",
        transactionDate: new Date().toISOString().slice(0, 10),
        notes: "Setoran awal pembukaan akun",
        toAccountId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }

    setSaving(false)
    setActiveModal(null)
  }

  const handleTransfer = async () => {
    if (!formTransfer.sourceId || !formTransfer.destId || !formTransfer.amount) return
    if (formTransfer.sourceId === formTransfer.destId) return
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
      userId: '',
      accountId: formTransfer.sourceId,
      category: 'Transfer',
      description: `Transfer ke ${dest?.name || "Akun Lain"}`,
      amount,
      type: "TRANSFER",
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: formTransfer.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    setSaving(false)
    setActiveModal(null)
  }

  const eligibleDestAccounts = useMemo(
    () => digitalAccounts.filter((a) => a.id !== formTransfer.sourceId),
    [digitalAccounts, formTransfer.sourceId]
  )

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
            Saldo Digital
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola saldo digital
          </p>
        </div>
      </motion.div>

      {/* TOTAL DIGITAL HERO */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-800 text-white p-6 md:p-8 shadow-xl shadow-blue-500/10"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl -ml-12 -mb-12" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-blue-200 uppercase tracking-wider">
            Total Saldo Digital
          </p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mt-2">
            {formatCurrency(totalDigital)}
          </h1>
          <p className="text-blue-200/80 text-sm mt-1">
            {digitalAccounts.length} dompet digital aktif
          </p>
        </div>
      </motion.div>

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => openModal("tambah-akun")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Akun</span>
        </button>
        <button
          onClick={() => openModal("transfer")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white nx-btn-primary-solid px-5 py-3.5 rounded-xl transition-colors "
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Transfer Antar Akun</span>
        </button>
      </motion.div>

      {/* ACCOUNT CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {digitalAccounts.map((account) => {
          const accountTx = transactions
            .filter((t) => t.accountId === account.id)
            .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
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
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                    style={{ backgroundColor: account.color || "#7c3aed" }}
                  >
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {account.name}
                    </h3>
                    <p className="text-[10px] text-zinc-400">{"Dompet Digital"}</p>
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
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t.description}</p>
                            <p className="text-[9px] text-zinc-400">{formatShortDate(t.transactionDate)}</p>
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
            <Wallet className="w-4 h-4 text-blue-500" />
            Riwayat Transaksi Digital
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
                      <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{t.description}</p>
                      <p className="text-[10px] text-zinc-400">
                        {formatShortDate(t.transactionDate)} &middot; {account?.name || "—"}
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

      {/* MODAL TAMBAH AKUN */}
      <AnimatePresence>
        {activeModal === "tambah-akun" && (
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
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tambah Akun
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tambah dompet digital baru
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
                      Nama Akun
                    </label>
                    <input
                      type="text"
                      value={formTambah.name}
                      onChange={(e) => setFormTambah({ ...formTambah, name: e.target.value })}
                      placeholder="Contoh: DANA, GoPay, OVO"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Saldo Awal
                    </label>
                    <input
                      type="number"
                      value={formTambah.initialBalance}
                      onChange={(e) => setFormTambah({ ...formTambah, initialBalance: e.target.value })}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Warna
                    </label>
                    <select
                      value={formTambah.color}
                      onChange={(e) => setFormTambah({ ...formTambah, color: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors"
                    >
                      {COLOR_OPTIONS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2 mt-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.value}
                          onClick={() => setFormTambah({ ...formTambah, color: c.value })}
                          className={`w-6 h-6 rounded-full border-2 transition-all ${
                            formTambah.color === c.value
                              ? "border-white dark:border-zinc-900 ring-2 ring-offset-1 ring-blue-500"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleTambahAkun}
                    disabled={saving || !formTambah.name || !formTambah.initialBalance}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Simpan Akun</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL TRANSFER ANTAR AKUN */}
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
                        Transfer Antar Akun
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Pindahkan saldo antar dompet digital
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
                      value={formTransfer.sourceId}
                      onChange={(e) => setFormTransfer({ ...formTransfer, sourceId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun sumber</option>
                      {digitalAccounts.map((a) => (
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
                      value={formTransfer.destId}
                      onChange={(e) => setFormTransfer({ ...formTransfer, destId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    >
                      <option value="" disabled>Pilih akun tujuan</option>
                      {eligibleDestAccounts.map((a) => (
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
                      placeholder="Contoh: Pindah saldo"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTransfer}
                    disabled={
                      saving ||
                      !formTransfer.sourceId ||
                      !formTransfer.destId ||
                      !formTransfer.amount ||
                      formTransfer.sourceId === formTransfer.destId
                    }
                    className="w-full py-3 rounded-xl text-sm font-bold text-white nx-btn-primary-solid disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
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

export default SaldoDigitalView
