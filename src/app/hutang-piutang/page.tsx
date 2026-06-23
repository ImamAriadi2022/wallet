"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, X, Check, CircleDollarSign, UserMinus, UserPlus, CalendarDays, Search } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { Debt, DebtType, DebtStatus } from "@/types"

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr + "T00:00:00")
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

const todayISO = () => new Date().toISOString().split("T")[0]

const typeFilters = [
  { key: "ALL" as const, label: "Semua", icon: null },
  { key: "HUTANG" as const, label: "Hutang", icon: UserMinus },
  { key: "PIUTANG" as const, label: "Piutang", icon: UserPlus },
]

export default function HutangPiutangPage() {
  const { debts, addDebt, removeDebt, updateDebt, payDebt } = useApp()

  const [typeFilter, setTypeFilter] = useState<"ALL" | DebtType>("ALL")
  const [statusFilter, setStatusFilter] = useState<"ALL" | DebtStatus>("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showPayModal, setShowPayModal] = useState<string | null>(null)
  const [payAmount, setPayAmount] = useState("")
  const [editDebtId, setEditDebtId] = useState<string | null>(null)

  const [form, setForm] = useState<{
    type: DebtType
    name: string
    amount: string
    description: string
    date: string
    dueDate: string
    notes: string
  }>({
    type: "PIUTANG",
    name: "",
    amount: "",
    description: "",
    date: todayISO(),
    dueDate: "",
    notes: "",
  })

  const filteredDebts = useMemo(() => {
    let result = debts
    if (typeFilter !== "ALL") result = result.filter((d) => d.type === typeFilter)
    if (statusFilter !== "ALL") result = result.filter((d) => d.status === statusFilter)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter((d) => d.name.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q))
    }
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [debts, typeFilter, statusFilter, searchQuery])

  const stats = useMemo(() => {
    const totalHutang = debts.filter((d) => d.type === "HUTANG").reduce((s, d) => s + d.remainingAmount, 0)
    const totalPiutang = debts.filter((d) => d.type === "PIUTANG").reduce((s, d) => s + d.remainingAmount, 0)
    const activeHutang = debts.filter((d) => d.type === "HUTANG" && d.status === "ACTIVE").length
    const activePiutang = debts.filter((d) => d.type === "PIUTANG" && d.status === "ACTIVE").length
    const paidHutang = debts.filter((d) => d.type === "HUTANG" && d.status === "PAID").length
    const paidPiutang = debts.filter((d) => d.type === "PIUTANG" && d.status === "PAID").length
    return { totalHutang, totalPiutang, net: totalPiutang - totalHutang, activeHutang, activePiutang, paidHutang, paidPiutang }
  }, [debts])

  const openAddModal = () => {
    setEditDebtId(null)
    setForm({ type: "PIUTANG", name: "", amount: "", description: "", date: todayISO(), dueDate: "", notes: "" })
    setShowAddModal(true)
  }

  const openEditModal = (debt: Debt) => {
    setEditDebtId(debt.id)
    setForm({
      type: debt.type,
      name: debt.name,
      amount: debt.amount.toString(),
      description: debt.description || "",
      date: debt.date,
      dueDate: debt.dueDate || "",
      notes: debt.notes || "",
    })
    setShowAddModal(true)
  }

  const handleAddOrEdit = () => {
    if (!form.name.trim() || !form.amount || Number(form.amount) <= 0) return
    const amount = Number(form.amount)
    if (editDebtId) {
      updateDebt(editDebtId, {
        type: form.type,
        name: form.name.trim(),
        amount,
        remainingAmount: amount,
        description: form.description.trim(),
        date: form.date,
        dueDate: form.dueDate || undefined,
        notes: form.notes.trim(),
      })
    } else {
      const newDebt: Debt = {
        id: generateId(),
        type: form.type,
        name: form.name.trim(),
        amount,
        remainingAmount: amount,
        description: form.description.trim(),
        date: form.date,
        dueDate: form.dueDate || undefined,
        status: "ACTIVE",
        notes: form.notes.trim(),
      }
      addDebt(newDebt)
    }
    setShowAddModal(false)
    setEditDebtId(null)
  }

  const handlePay = () => {
    if (!showPayModal || !payAmount || Number(payAmount) <= 0) return
    payDebt(showPayModal, Number(payAmount))
    setShowPayModal(null)
    setPayAmount("")
  }

  const handleDelete = (id: string) => {
    if (confirm("Hapus catatan ini?")) removeDebt(id)
  }

  const overdueDebts = useMemo(
    () => debts.filter((d) => d.status === "ACTIVE" && d.dueDate && d.dueDate < todayISO()).length,
    [debts]
  )

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black">Hutang Piutang</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Catat dan kelola hutang piutang</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 nx-btn-primary nx-btn-primary-glow text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <p className="text-[10px] font-semibold text-red-500 uppercase tracking-wider">Total Hutang</p>
          <p className="text-lg font-black text-red-500">{formatCurrency(stats.totalHutang)}</p>
          <p className="text-[10px] text-zinc-400">{stats.activeHutang} aktif · {stats.paidHutang} lunas</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <p className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">Total Piutang</p>
          <p className="text-lg font-black text-emerald-500">{formatCurrency(stats.totalPiutang)}</p>
          <p className="text-[10px] text-zinc-400">{stats.activePiutang} aktif · {stats.paidPiutang} lunas</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Selisih</p>
          <p className={`text-lg font-black ${stats.net >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {formatCurrency(Math.abs(stats.net))}
          </p>
          <p className="text-[10px] text-zinc-400">{stats.net >= 0 ? "Piutang lebih besar" : "Hutang lebih besar"}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-1">
          <p className="text-[10px] font-semibold text-amber-500 uppercase tracking-wider">Jatuh Tempo</p>
          <p className="text-lg font-black text-amber-500">{overdueDebts}</p>
          <p className="text-[10px] text-zinc-400">melewati jatuh tempo</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {typeFilters.map((tf) => {
            const isActive = typeFilter === tf.key
            return (
              <button
                key={tf.key}
                onClick={() => setTypeFilter(tf.key)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  isActive
                    ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {tf.icon && <tf.icon className="w-3.5 h-3.5" />}
                {tf.label}
              </button>
            )
          })}
        </div>
        <div className="flex gap-1.5">
          {(["ALL", "ACTIVE", "PAID"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                statusFilter === s
                  ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              {s === "ALL" ? "Semua" : s === "ACTIVE" ? "Aktif" : "Lunas"}
            </button>
          ))}
        </div>
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
          />
        </div>
      </div>

      {/* Debt List */}
      {filteredDebts.length === 0 ? (
        <div className="text-center py-16">
          <CircleDollarSign className="w-12 h-12 mx-auto text-zinc-300 dark:text-zinc-600 mb-3" />
          <p className="text-sm font-bold text-zinc-400">Belum ada catatan</p>
          <p className="text-[11px] text-zinc-400 mt-1">Tambahkan hutang atau piutang baru</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredDebts.map((debt) => {
            const isOverdue = debt.status === "ACTIVE" && debt.dueDate && debt.dueDate < todayISO()
            const isPartial = debt.status === "ACTIVE" && debt.remainingAmount < debt.amount
            return (
              <motion.div
                key={debt.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-white/50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        debt.type === "HUTANG"
                          ? "bg-red-100 dark:bg-red-950/30 text-red-500"
                          : "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500"
                      }`}
                    >
                      {debt.type === "HUTANG" ? <UserMinus className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold truncate">{debt.name}</p>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            debt.type === "HUTANG"
                              ? "bg-red-100 dark:bg-red-950/30 text-red-500"
                              : "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500"
                          }`}
                        >
                          {debt.type === "HUTANG" ? "Hutang" : "Piutang"}
                        </span>
                        {debt.status === "PAID" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-500">
                            Lunas
                          </span>
                        )}
                        {isOverdue && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/30 text-amber-500">
                            Jatuh Tempo
                          </span>
                        )}
                        {isPartial && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/30 text-blue-500">
                            Cicil
                          </span>
                        )}
                      </div>
                      {debt.description && (
                        <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{debt.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-zinc-400">
                        <span>{formatDate(debt.date)}</span>
                        {debt.dueDate && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            {formatDate(debt.dueDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-black ${
                        debt.type === "HUTANG" ? "text-red-500" : "text-emerald-500"
                      }`}
                    >
                      {formatCurrency(debt.remainingAmount)}
                    </p>
                    {isPartial && (
                      <p className="text-[10px] text-zinc-400 line-through">{formatCurrency(debt.amount)}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  {debt.status === "ACTIVE" && (
                    <button
                      onClick={() => { setShowPayModal(debt.id); setPayAmount(debt.remainingAmount.toString()) }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold hover:bg-emerald-200 dark:hover:bg-emerald-900/30 transition-all"
                    >
                      <Check className="w-3 h-3" />
                      Bayar
                    </button>
                  )}
                  <button
                    onClick={() => openEditModal(debt)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(debt.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-950/30 text-red-500 text-[10px] font-bold hover:bg-red-200 dark:hover:bg-red-900/30 transition-all"
                  >
                    Hapus
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-black">{editDebtId ? "Edit Catatan" : "Tambah Catatan Baru"}</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Type Toggle */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setForm((f) => ({ ...f, type: "PIUTANG" }))}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      form.type === "PIUTANG"
                        ? "bg-emerald-500 text-white"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    Piutang (Orang berhutang ke saya)
                  </button>
                  <button
                    onClick={() => setForm((f) => ({ ...f, type: "HUTANG" }))}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      form.type === "HUTANG"
                        ? "bg-red-500 text-white"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    Hutang (Saya berhutang)
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Nama</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Nama orang"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Jumlah</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400">Rp</span>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                      placeholder="0"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Deskripsi</label>
                  <input
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Misal: Pinjaman untuk modal usaha"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Tanggal</label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Jatuh Tempo</label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-zinc-500 mb-1.5 block">Catatan</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Catatan tambahan..."
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-xs outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all resize-none"
                  />
                </div>

                <button
                  onClick={handleAddOrEdit}
                  className="w-full py-3 nx-btn-primary nx-btn-primary-glow text-white rounded-xl text-xs font-bold transition-all"
                >
                  {editDebtId ? "Simpan Perubahan" : "Tambah Catatan"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pay Modal */}
      <AnimatePresence>
        {showPayModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => { setShowPayModal(null); setPayAmount("") }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-black">Bayar</h2>
                <button
                  onClick={() => { setShowPayModal(null); setPayAmount("") }}
                  className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs text-zinc-500 mb-3">Jumlah yang dibayarkan</p>
              <div className="relative mb-4">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400">Rp</span>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500 transition-all"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => { setShowPayModal(null); setPayAmount("") }}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handlePay}
                  disabled={!payAmount || Number(payAmount) <= 0}
                  className="flex-1 py-2.5 nx-btn-primary nx-btn-primary-glow text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                >
                  Konfirmasi
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
