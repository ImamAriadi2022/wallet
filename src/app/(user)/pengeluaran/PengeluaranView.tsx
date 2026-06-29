"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency } from "@/lib/formatter"
import {
  TrendingDown,
  Calendar,
  BarChart3,
  Receipt,
  Filter,
  Wallet,
  Plus,
  ScanLine,
  X,
  Upload,
  Store,
  Tag,
  DollarSign,
  CalendarDays,
} from "lucide-react"

const expenseCategoryList = [
  { name: 'Makanan', color: '#ef4444' },
  { name: 'Minuman', color: '#f97316' },
  { name: 'Transportasi', color: '#3b82f6' },
  { name: 'Rokok', color: '#6b7280' },
  { name: 'Belanja', color: '#ec4899' },
  { name: 'Hiburan', color: '#8b5cf6' },
  { name: 'Kesehatan', color: '#10b981' },
  { name: 'Pendidikan', color: '#06b6d4' },
  { name: 'Rumah Tangga', color: '#14b8a6' },
  { name: 'Internet & Pulsa', color: '#0ea5e9' },
  { name: 'Tagihan', color: '#eab308' },
  { name: 'Traveling', color: '#6366f1' },
  { name: 'Hadiah', color: '#ec4899' },
  { name: 'Lainnya', color: '#6b7280' },
]

const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const formatDateDisplay = (dateStr: string) => {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ]
  const [y, m, d] = dateStr.split('-')
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`
}

const todayStr = () => new Date().toISOString().slice(0, 10)

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
}

const modalOverlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalContentVariants = {
  hidden: { scale: 0.92, opacity: 0, y: 20 },
  visible: { scale: 1, opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 30 } },
  exit: { scale: 0.92, opacity: 0, y: 20, transition: { duration: 0.15 } },
}

const PengeluaranView = () => {
  const { accounts, transactions, addTransaction, updateAccountBalance } = useApp()

  console.log('[PENGELUARAN] Page mounted', {
    accountsCount: accounts?.length,
    transactionsCount: transactions?.length,
  })

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showScanModal, setShowScanModal] = useState(false)
  const [scanStep, setScanStep] = useState<'upload' | 'preview'>('upload')

  const [addForm, setAddForm] = useState({
    title: '',
    amount: '',
    category: 'Makanan',
    date: todayStr(),
    accountId: '',
    notes: '',
  })

  const [scanForm, setScanForm] = useState({
    merchant: 'Indomaret',
    category: 'Belanja',
    amount: '25000',
    date: todayStr(),
  })

  const currentYear = 2026
  const currentMonth = 6

  const expenseTransactions = useMemo(() => {
    const result = transactions.filter((t) => {
      if (!t) { console.log('[PENGELUARAN] Undefined transaction in expense filter'); return false }
      return t.type === 'EXPENSE'
    })
    console.log('[PENGELUARAN] expenseTransactions useMemo', { total: transactions.length, expenseCount: result.length, firstDate: result[0]?.transactionDate, lastDate: result[result.length - 1]?.transactionDate })
    return result
  }, [transactions])

  const filteredTransactions = useMemo(
    () => {
      const result = selectedCategory
        ? expenseTransactions.filter((t) => {
            if (!t) return false
            return t.category === selectedCategory
          })
        : expenseTransactions
      console.log('[PENGELUARAN] filteredTransactions useMemo', { selectedCategory, before: expenseTransactions.length, after: result.length })
      return result
    },
    [expenseTransactions, selectedCategory]
  )

  const totalYear = useMemo(() => {
    const result = expenseTransactions
      .filter((t) => {
        if (!t || !t.transactionDate) {
          console.log('[PENGELUARAN] Transaction missing date in totalYear', { id: t?.id })
          return false
        }
        return t.transactionDate.startsWith(`${currentYear}-`)
      })
      .reduce((sum, t) => sum + (t?.amount || 0), 0)
    console.log('[PENGELUARAN] totalYear calculated', { result })
    return result
  }, [expenseTransactions, currentYear])

  const totalMonth = useMemo(() => {
    const result = expenseTransactions
      .filter((t) => {
        if (!t || !t.transactionDate) return false
        return t.transactionDate.startsWith(`${currentYear}-${String(currentMonth).padStart(2, '0')}-`)
      })
      .reduce((sum, t) => sum + (t?.amount || 0), 0)
    return result
  }, [expenseTransactions, currentYear, currentMonth])

  const monthsWithData = useMemo(() => {
    const months = new Set(
      expenseTransactions
        .filter((t) => {
          if (!t || !t.transactionDate) return false
          return t.transactionDate.startsWith(`${currentYear}-`)
        })
        .map((t) => t.transactionDate.slice(0, 7))
    )
    const result = months.size || 1
    console.log('[PENGELUARAN] monthsWithData', { result })
    return result
  }, [expenseTransactions, currentYear])

  const monthlyAvg = useMemo(
    () => totalYear / monthsWithData,
    [totalYear, monthsWithData]
  )

  const sortedTransactions = useMemo(() => {
    const result = [...filteredTransactions].sort((a, b) => {
      if (!a?.transactionDate || !b?.transactionDate) return 0
      return b.transactionDate.localeCompare(a.transactionDate)
    })
    console.log('[PENGELUARAN] sortedTransactions useMemo', { before: filteredTransactions.length, after: result.length })
    return result
  }, [filteredTransactions])

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseInt(addForm.amount)
    if (!addForm.title || !amount || !addForm.accountId) return

    const account = accounts.find((a) => a.id === addForm.accountId)
    if (!account) return

    const transaction = {
      id: generateId(),
      userId: '',
      accountId: addForm.accountId,
      category: addForm.category,
      description: addForm.title,
      amount,
      type: 'EXPENSE' as const,
      transactionDate: addForm.date,
      notes: addForm.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    addTransaction(transaction)
    updateAccountBalance(addForm.accountId, account.balance - amount)

    setAddForm({
      title: '',
      amount: '',
      category: 'Makanan',
      date: todayStr(),
      accountId: '',
      notes: '',
    })
    setShowAddModal(false)
  }

  const handleScanSave = () => {
    const amount = parseInt(scanForm.amount)
    if (!amount) return

    const defaultAccount = accounts[0]
    if (!defaultAccount) return

    const transaction = {
      id: generateId(),
      userId: '',
      accountId: defaultAccount.id,
      category: scanForm.category,
      description: scanForm.merchant,
      amount,
      type: 'EXPENSE' as const,
      transactionDate: scanForm.date,
      notes: null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    addTransaction(transaction)
    updateAccountBalance(defaultAccount.id, defaultAccount.balance - amount)

    setScanForm({ merchant: 'Indomaret', category: 'Belanja', amount: '25000', date: todayStr() })
    setScanStep('upload')
    setShowScanModal(false)
  }

  const handleOpenScan = () => {
    setScanStep('upload')
    setScanForm({ merchant: 'Indomaret', category: 'Belanja', amount: '25000', date: todayStr() })
    setShowScanModal(true)
  }

  const resetAddForm = () => {
    setAddForm({ title: '', amount: '', category: 'Makanan', date: todayStr(), accountId: '', notes: '' })
    setShowAddModal(false)
  }

  const inputClass = 'w-full bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 rounded-xl px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/50 transition-all duration-200'
  const labelClass = 'text-[11px] uppercase font-bold tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5 block'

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
            Pengeluaran
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Pantau dan kendalikan setiap pengeluaranmu
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Update</span>
        </div>
      </motion.div>

      {/* SUMMARY CARDS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Pengeluaran Tahun Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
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
              Pengeluaran Bulan Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center">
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
            {filteredTransactions.length}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1">
            {selectedCategory ? `Kategori ${selectedCategory}` : 'Total transaksi'}
          </p>
        </div>
      </motion.div>

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="flex flex-wrap gap-3">
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 nx-btn-primary-solid text-white text-sm font-bold rounded-xl transition-all duration-200 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Tambah Pengeluaran
        </button>
        <button
          onClick={handleOpenScan}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800/60 hover:bg-zinc-200 dark:hover:bg-zinc-700/60 text-zinc-700 dark:text-zinc-300 text-sm font-bold rounded-xl border border-zinc-200 dark:border-zinc-700/50 transition-all duration-200 active:scale-95"
        >
          <ScanLine className="w-4 h-4" />
          Scan Struk
        </button>
      </motion.div>

      {/* ADD EXPENSE MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            key="add-modal"
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={resetAddForm}
          >
            <motion.div
              key="add-modal-content"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass-card rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-violet-500" />
                  Tambah Pengeluaran
                </h3>
                <button
                  onClick={resetAddForm}
                  className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className={labelClass}>Judul</label>
                  <input
                    type="text"
                    placeholder="Contoh: Makan Siang"
                    value={addForm.title}
                    onChange={(e) => setAddForm((f) => ({ ...f, title: e.target.value }))}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Nominal</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 dark:text-zinc-500">
                      Rp
                    </span>
                    <input
                      type="number"
                      placeholder="0"
                      value={addForm.amount}
                      onChange={(e) => setAddForm((f) => ({ ...f, amount: e.target.value }))}
                      className={`${inputClass} pl-10`}
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Kategori</label>
                  <select
                    value={addForm.category}
                    onChange={(e) => setAddForm((f) => ({ ...f, category: e.target.value }))}
                    className={inputClass}
                  >
                    {expenseCategoryList.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Tanggal</label>
                  <input
                    type="date"
                    value={addForm.date}
                    onChange={(e) => setAddForm((f) => ({ ...f, date: e.target.value }))}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Akun Sumber Dana</label>
                  <select
                    value={addForm.accountId}
                    onChange={(e) => setAddForm((f) => ({ ...f, accountId: e.target.value }))}
                    className={inputClass}
                    required
                  >
                    <option value="" disabled>
                      Pilih akun...
                    </option>
                    {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Pengeluaran accounts dropdown', { count: accounts.length }); return null })()}
                    {accounts.map((acc, idx) => {
                      if (typeof console !== 'undefined') console.log('[RENDER] AccountOption', { index: idx, id: acc?.id, name: acc?.name, balance: acc?.balance })
                      return (
                      <option key={acc?.id || idx} value={acc?.id || ''}>
                        {acc?.name || '—'} ({formatCurrency(acc?.balance || 0)})
                      </option>
                      )
                    })}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Catatan</label>
                  <textarea
                    placeholder="Opsional..."
                    value={addForm.notes}
                    onChange={(e) => setAddForm((f) => ({ ...f, notes: e.target.value }))}
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 nx-btn-primary-solid text-white text-sm font-bold rounded-xl transition-all duration-200 active:scale-[0.98]"
                >
                  Simpan Pengeluaran
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCAN STRUK MODAL */}
      <AnimatePresence>
        {showScanModal && (
          <motion.div
            key="scan-modal"
            variants={modalOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                  onClick={() => (setShowScanModal(false), setScanStep('upload'))}
          >
            <motion.div
              key="scan-modal-content"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass-card rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <ScanLine className="w-4 h-4 text-violet-500" />
                  Scan Struk
                </h3>
                <button
            onClick={() => (setShowScanModal(false), setScanStep('upload'))}
                  className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {scanStep === 'upload' ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-12 px-4"
                >
                  <button
                    onClick={() => setScanStep('preview')}
                    className="w-full flex flex-col items-center gap-4 p-10 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-600 hover:border-violet-400 dark:hover:border-violet-500 bg-zinc-50 dark:bg-zinc-900/40 transition-all duration-200 cursor-pointer group"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Upload className="w-7 h-7" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
                        Upload Foto Struk
                      </p>
                      <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">
                        Klik untuk upload (simulasi)
                      </p>
                    </div>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/50 rounded-xl">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      OCR Selesai — Silakan periksa hasil scan sebelum menyimpan
                    </span>
                  </div>

                  <div>
                    <label className={labelClass}>
                      <Store className="w-3 h-3 inline mr-1" />
                      Merchant
                    </label>
                    <input
                      type="text"
                      value={scanForm.merchant}
                      onChange={(e) => setScanForm((f) => ({ ...f, merchant: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      <Tag className="w-3 h-3 inline mr-1" />
                      Kategori
                    </label>
                    <select
                      value={scanForm.category}
                      onChange={(e) => setScanForm((f) => ({ ...f, category: e.target.value }))}
                      className={inputClass}
                    >
                      {expenseCategoryList.map((cat) => (
                        <option key={cat.name} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      <DollarSign className="w-3 h-3 inline mr-1" />
                      Nominal
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 dark:text-zinc-500">
                        Rp
                      </span>
                      <input
                        type="number"
                        value={scanForm.amount}
                        onChange={(e) => setScanForm((f) => ({ ...f, amount: e.target.value }))}
                        className={`${inputClass} pl-10`}
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      <CalendarDays className="w-3 h-3 inline mr-1" />
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={scanForm.date}
                      onChange={(e) => setScanForm((f) => ({ ...f, date: e.target.value }))}
                      className={inputClass}
                    />
                  </div>

                  <button
                    onClick={handleScanSave}
                    className="w-full py-2.5 nx-btn-primary-solid text-white text-sm font-bold rounded-xl transition-all duration-200 active:scale-[0.98]"
                  >
                    Simpan
                  </button>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CATEGORY FILTER */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
            Filter Kategori
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all duration-200 ${
              selectedCategory === null
                ? 'bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-500/20'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
            }`}
          >
            Semua
          </button>
          {expenseCategoryList.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all duration-200 flex items-center gap-1.5 ${
                selectedCategory === cat.name
                  ? 'text-white border-transparent shadow-sm'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
              style={
                selectedCategory === cat.name
                  ? { backgroundColor: cat.color, borderColor: cat.color }
                  : undefined
              }
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </button>
          ))}
        </div>
      </motion.div>

      {/* TRANSACTION TABLE */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-red-500" />
            Riwayat Pengeluaran
          </h3>
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
            {filteredTransactions.length} transaksi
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
              {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Pengeluaran transactions', { count: sortedTransactions.length }); return null })()}
              {sortedTransactions.map((t, idx) => {
                if (typeof console !== 'undefined') console.log('[RENDER] PengeluaranTransaction', { index: idx, id: t?.id, title: t?.description, amount: t?.amount, category: t?.category, date: t?.transactionDate, hasNotes: t?.notes != null })
                const cat = expenseCategoryList.find((c) => c.name === t?.category)
                return (
                  <tr
                    key={t.id}
                    className="border-b border-zinc-50 dark:border-zinc-900/60 last:border-none"
                  >
                    <td className="py-3 pr-4">
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {formatDateDisplay(t.transactionDate)}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                        {t.description}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                        style={{
                          backgroundColor: cat?.color ? `${cat.color}15` : undefined,
                          color: cat?.color || undefined,
                        }}
                      >
                        {t.category || '—'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="text-xs font-extrabold text-red-600 dark:text-red-400">
                        -{formatCurrency(t.amount)}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default PengeluaranView
