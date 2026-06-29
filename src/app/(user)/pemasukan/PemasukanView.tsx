"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency } from "@/lib/formatter"
import {
  TrendingUp,
  Calendar,
  BarChart3,
  Receipt,
  Wallet,
  Plus,
  X,
  ArrowUpCircle,
} from "lucide-react"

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

const INCOME_CATEGORIES = ["Gaji", "Freelance", "Bonus", "THR", "Hadiah", "Penjualan", "Dividen", "Lainnya"]

interface FormState {
  title: string
  amount: string
  category: string
  date: string
  accountId: string
}

const initialForm: FormState = {
  title: "",
  amount: "",
  category: "Gaji",
  date: new Date().toISOString().slice(0, 10),
  accountId: "",
}

const PemasukanView = () => {
  const { accounts, transactions, addTransaction, updateAccountBalance } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<FormState>(initialForm)
  const [saving, setSaving] = useState(false)

  const currentYear = 2026
  const currentMonth = 6

  const incomeTransactions = useMemo(
    () => transactions.filter((t) => t.type === "INCOME"),
    [transactions]
  )

  const totalYear = useMemo(
    () => incomeTransactions
      .filter((t) => t.transactionDate.startsWith(`${currentYear}-`))
      .reduce((sum, t) => sum + t.amount, 0),
    [incomeTransactions, currentYear]
  )

  const totalMonth = useMemo(
    () => incomeTransactions
      .filter((t) => t.transactionDate.startsWith(
        `${currentYear}-${String(currentMonth).padStart(2, "0")}-`
      ))
      .reduce((sum, t) => sum + t.amount, 0),
    [incomeTransactions, currentYear, currentMonth]
  )

  const monthsWithData = useMemo(() => {
    const months = new Set(
      incomeTransactions
        .filter((t) => t.transactionDate.startsWith(`${currentYear}-`))
        .map((t) => t.transactionDate.slice(0, 7))
    )
    return months.size || 1
  }, [incomeTransactions, currentYear])

  const monthlyAvg = useMemo(
    () => totalYear / monthsWithData,
    [totalYear, monthsWithData]
  )

  const sortedTransactions = useMemo(
    () => [...incomeTransactions].sort((a, b) => b.transactionDate.localeCompare(a.transactionDate)),
    [incomeTransactions]
  )

  const targetAccounts = useMemo(
    () => accounts.filter((a) =>
      ["PHYSICAL_CASH", "DIGITAL_BALANCE", "DIGITAL_SAVINGS"].includes(a.type)
    ),
    [accounts]
  )

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!form.title || !form.amount || !form.accountId) return

    setSaving(true)

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
    const amount = Number(form.amount)

    const newTransaction = {
      id,
      userId: '',
      accountId: form.accountId,
      category: form.category,
      description: form.title,
      amount,
      type: "INCOME" as const,
      transactionDate: form.date,
      notes: null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const targetAccount = accounts.find((a) => a.id === form.accountId)
    if (targetAccount) {
      updateAccountBalance(form.accountId, targetAccount.balance + amount)
    }

    addTransaction(newTransaction)
    setForm(initialForm)
    setModalOpen(false)
    setSaving(false)
  }

  const openModal = () => {
    setForm({
      ...initialForm,
      date: new Date().toISOString().slice(0, 10),
      accountId: targetAccounts[0]?.id || "",
    })
    setModalOpen(true)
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
            Pemasukan
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Lacak seluruh pemasukan dan pendapatanmu
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Live Update</span>
          </div>
          <button
            onClick={openModal}
            className="flex items-center gap-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pemasukan</span>
          </button>
        </div>
      </motion.div>

      {/* SUMMARY CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Pemasukan Tahun Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalYear)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Tahun {currentYear}</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Pemasukan Bulan Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(totalMonth)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Bulan Juni 2026</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Rata-rata Bulanan
            </span>
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {formatCurrency(monthlyAvg)}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Rata-rata per bulan</p>
        </div>

        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Jumlah Transaksi
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            {incomeTransactions.length}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">Total transaksi pemasukan</p>
        </div>
      </motion.div>

      {/* TRANSACTION TABLE */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-500" />
            Riwayat Pemasukan
          </h3>
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
            {incomeTransactions.length} transaksi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800/80">
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Tanggal
                </th>
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Judul
                </th>
                <th className="text-left text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3 pr-4">
                  Kategori
                </th>
                <th className="text-right text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500 pb-3">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTransactions.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-zinc-50 dark:border-zinc-900/60 last:border-none"
                >
                  <td className="py-3 pr-4">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {t.transactionDate}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.description}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                      {t.category || "—"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{formatCurrency(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* MODAL OVERLAY */}
      <AnimatePresence>
        {modalOpen && (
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
                {/* Modal Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <ArrowUpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tambah Pemasukan
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Catat pendapatan baru
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Form */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Judul
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => handleChange("title", e.target.value)}
                      placeholder="Contoh: Gaji Bulanan"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Nominal
                    </label>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => handleChange("amount", e.target.value)}
                      placeholder="0"
                      min="0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Kategori
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      {INCOME_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => handleChange("date", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Akun Tujuan
                    </label>
                    <select
                      value={form.accountId}
                      onChange={(e) => handleChange("accountId", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    >
                      <option value="" disabled>
                        Pilih akun tujuan
                      </option>
                      {targetAccounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {formatCurrency(a.balance)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={saving || !form.title || !form.amount || !form.accountId}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Simpan Pemasukan</span>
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

export default PemasukanView
