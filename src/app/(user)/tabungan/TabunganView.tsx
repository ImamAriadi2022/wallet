"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Target, X, AlertTriangle, Plus } from "lucide-react"
import type { Goal, Account } from "@/types"

import SavingsStatsCards from "./components/SavingsStatsCards"
import SavingsTransactionList from "./components/SavingsTransactionList"
import SavingsForm from "./components/SavingsForm"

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

const colorOptions = [
  { label: "Pink", value: "#ec4899" },
  { label: "Violet", value: "#8b5cf6" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Orange", value: "#f97316" },
  { label: "Green", value: "#10b981" },
]

type ModalType = "setor" | "tarik" | "tambah-target" | "edit-goal" | "hapus-goal" | null

export default function TabunganView() {
  const { accounts, transactions, addTransaction, goals, addGoal, addGoalProgress,
    updateGoal, deleteGoal, addAccount, updateAccount, deleteAccount } = useApp()
  const [activeModal, setActiveModal] = useState<ModalType>(null)
  const [saving, setSaving] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null)

  // New goal form
  const [newGoalName, setNewGoalName] = useState("")
  const [newGoalTarget, setNewGoalTarget] = useState("")
  const [newGoalColor, setNewGoalColor] = useState("#8b5cf6")
  const [newGoalSavingsType, setNewGoalSavingsType] = useState<Goal["savingsType"]>("SALDO")

  // Edit goal form
  const [editGoalName, setEditGoalName] = useState("")
  const [editGoalTarget, setEditGoalTarget] = useState("")
  const [editGoalColor, setEditGoalColor] = useState("#8b5cf6")
  const [editGoalSavingsType, setEditGoalSavingsType] = useState<Goal["savingsType"]>("SALDO")

  // All FINANCE goals (not just active — completed/cancelled also have accounts)
  const financeGoals = useMemo(
    () => goals.filter((g) => g.category === "FINANCE").sort((a, b) => a.title.localeCompare(b.title)),
    [goals]
  )

  // DIGITAL_SAVINGS accounts (auto-created alongside goals)
  const savingsAccounts = useMemo(
    () => accounts.filter((a) => a.type === "DIGITAL_SAVINGS"),
    [accounts]
  )

  // Non-savings accounts (source/destination for setor/tarik)
  const sourceAccounts = useMemo(
    () => accounts.filter((a) => a.type !== "DIGITAL_SAVINGS"),
    [accounts]
  )

  const savingsIds = useMemo(
    () => new Set(savingsAccounts.map((a) => a.id)),
    [savingsAccounts]
  )

  const totalSavings = useMemo(
    () => financeGoals.reduce((sum, g) => sum + g.currentValue, 0),
    [financeGoals]
  )

  // Find linked account for a goal
  const getLinkedAccount = (goal: Goal): Account | undefined =>
    savingsAccounts.find((a) => a.id === goal.linkedAccountId)

  const recentTransactions = useMemo(
    () => transactions
      .filter((t) => savingsIds.has(t.accountId) || savingsIds.has(t.toAccountId ?? ""))
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
      .slice(0, 10),
    [transactions, savingsIds]
  )

  const [formSetor, setFormSetor] = useState({ fromAccountId: "", toAccountId: "", amount: "", notes: "" })
  const [formTarik, setFormTarik] = useState({ fromAccountId: "", toAccountId: "", amount: "", notes: "" })
  const [pendingGoalId, setPendingGoalId] = useState<string | null>(null)

  const openModal = (type: ModalType) => {
    if (type === "tambah-target") {
      setNewGoalName("")
      setNewGoalTarget("")
      setNewGoalColor("#8b5cf6")
      setNewGoalSavingsType("SALDO")
    }
    setActiveModal(type)
  }

  const handleSetor = async () => {
    if (!formSetor.fromAccountId || !formSetor.toAccountId || !formSetor.amount) return
    const goalId = pendingGoalId
    setSaving(true)

    const amount = Number(formSetor.amount)

    const created = await addTransaction({
      id: "",
      userId: "",
      accountId: formSetor.fromAccountId,
      toAccountId: formSetor.toAccountId,
      category: 'Tabungan',
      description: "Setor Tabungan",
      amount,
      type: "TRANSFER",
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: formSetor.notes || null,
      createdAt: "",
      updatedAt: "",
    })

    if (goalId) {
      await addGoalProgress(goalId, amount)
    }

    setSaving(false)
    setPendingGoalId(null)
    setActiveModal(null)
  }

  const handleTarik = async () => {
    if (!formTarik.fromAccountId || !formTarik.toAccountId || !formTarik.amount) return
    const goalId = pendingGoalId
    setSaving(true)

    const amount = Number(formTarik.amount)

    await addTransaction({
      id: "",
      userId: "",
      accountId: formTarik.fromAccountId,
      toAccountId: formTarik.toAccountId,
      category: 'Tabungan',
      description: goalId ? "Tarik dari Target" : "Tarik Tabungan",
      amount,
      type: "TRANSFER",
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: formTarik.notes || null,
      createdAt: "",
      updatedAt: "",
    })

    if (goalId) {
      await addGoalProgress(goalId, -amount)
    }

    setSaving(false)
    setPendingGoalId(null)
    setActiveModal(null)
  }

  const handleAddGoal = async () => {
    if (!newGoalName.trim() || !newGoalTarget) return
    setSaving(true)

    // 1. Create the DIGITAL_SAVINGS account with same name
    const createdAccount = await addAccount({
      id: "",
      userId: "",
      name: newGoalName.trim(),
      type: "DIGITAL_SAVINGS",
      balance: 0,
      currency: "IDR",
      color: newGoalColor,
      icon: "landmark",
      isArchived: false,
      createdAt: "",
      updatedAt: "",
    })

    if (!createdAccount) {
      setSaving(false)
      return
    }

    // 2. Create the goal linked to the account
    await addGoal({
      title: newGoalName.trim(),
      category: "FINANCE",
      targetValue: Number(newGoalTarget),
      currentValue: 0,
      color: newGoalColor,
      icon: "target",
      linkedAccountId: createdAccount.id,
      savingsType: newGoalSavingsType || "SALDO",
    } as Goal)

    setSaving(false)
    setNewGoalName("")
    setNewGoalTarget("")
    setNewGoalColor("#8b5cf6")
    setNewGoalSavingsType("SALDO")
    setActiveModal(null)
  }

  const handleEditGoal = async () => {
    if (!selectedGoal || !editGoalName.trim() || !editGoalTarget) return
    setSaving(true)

    await updateGoal(selectedGoal.id, {
      title: editGoalName.trim(),
      targetValue: Number(editGoalTarget),
      color: editGoalColor,
      savingsType: editGoalSavingsType || "SALDO",
    })

    // Also rename the linked account
    const linked = getLinkedAccount(selectedGoal)
    if (linked && linked.name !== editGoalName.trim()) {
      await updateAccount(linked.id, { name: editGoalName.trim() })
    }

    setSaving(false)
    setSelectedGoal(null)
    setActiveModal(null)
  }

  const handleDeleteGoal = async () => {
    if (!selectedGoal) return
    setSaving(true)

    const linked = getLinkedAccount(selectedGoal)
    await deleteGoal(selectedGoal.id)
    if (linked) {
      await deleteAccount(linked.id)
    }

    setSaving(false)
    setSelectedGoal(null)
    setActiveModal(null)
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
            Tabungan & Target
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola target tabungan keuanganmu
          </p>
        </div>
        {financeGoals.length > 0 && (
          <button
            onClick={() => openModal("tambah-target")}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-500 transition-colors shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-4 h-4" />
            Buat Target Baru
          </button>
        )}
      </motion.div>

      <SavingsStatsCards
        goals={financeGoals}
        accounts={savingsAccounts}
        transactions={transactions}
        totalSavings={totalSavings}
        onSetor={(goalId, accountId) => {
          setPendingGoalId(goalId)
          setFormSetor({
            fromAccountId: sourceAccounts[0]?.id || "",
            toAccountId: accountId,
            amount: "",
            notes: "",
          })
          setActiveModal("setor")
        }}
        onTarik={(goalId, accountId) => {
          setPendingGoalId(goalId)
          setFormTarik({
            fromAccountId: accountId,
            toAccountId: sourceAccounts[0]?.id || "",
            amount: "",
            notes: "",
          })
          setActiveModal("tarik")
        }}
        onEditGoal={(goal) => {
          setSelectedGoal(goal)
          setEditGoalName(goal.title)
          setEditGoalTarget(String(goal.targetValue))
          setEditGoalColor(goal.color || "#8b5cf6")
          setEditGoalSavingsType(goal.savingsType || "SALDO")
          setActiveModal("edit-goal")
        }}
        onDeleteGoal={(goal) => {
          setSelectedGoal(goal)
          setActiveModal("hapus-goal")
        }}
        onCreateGoal={() => openModal("tambah-target")}
      />

      <SavingsTransactionList
        recentTransactions={recentTransactions}
        accounts={accounts}
        savingsIds={savingsIds}
      />

      {/* MODAL TAMBAH TARGET */}
      {activeModal === "tambah-target" && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" />
                Buat Target Baru
              </h3>
              <button onClick={() => setActiveModal(null)}
                className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Nama Target</label>
                <input type="text" value={newGoalName} onChange={(e) => setNewGoalName(e.target.value)} placeholder="Contoh: Dana Pensiun" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Nominal Target</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 dark:text-zinc-500">Rp</span>
                  <input type="number" value={newGoalTarget} onChange={(e) => setNewGoalTarget(e.target.value)} placeholder="0" min="0" className={`${inputClass} pl-10`} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Bentuk Tabungan</label>
                <select value={newGoalSavingsType} onChange={(e) => setNewGoalSavingsType(e.target.value as Goal["savingsType"])}
                  className={inputClass}>
                  <option value="FISIK">💵 Fisik (Uang Tunai)</option>
                  <option value="SALDO">💰 Saldo Digital</option>
                  <option value="REKSA_DANA">📈 Reksadana</option>
                  <option value="SAHAM">📊 Saham</option>
                  <option value="CRYPTO">₿ Crypto</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Warna</label>
                <div className="flex gap-2">
                  {colorOptions.map((c) => (
                    <button key={c.value} onClick={() => setNewGoalColor(c.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${newGoalColor === c.value ? 'border-zinc-900 dark:border-white scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c.value }} title={c.label} />
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-zinc-400">
                Akun tabungan &quot;{newGoalName || "..."}&quot; akan dibuat otomatis.
              </p>
              <button onClick={handleAddGoal} disabled={saving || !newGoalName.trim() || !newGoalTarget}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {saving ? "Menyimpan..." : "Buat Target"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL EDIT GOAL */}
      {activeModal === "edit-goal" && selectedGoal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-500" />
                Edit Target
              </h3>
              <button onClick={() => setActiveModal(null)}
                className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Nama Target</label>
                <input type="text" value={editGoalName} onChange={(e) => setEditGoalName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Nominal Target</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400 dark:text-zinc-500">Rp</span>
                  <input type="number" value={editGoalTarget} onChange={(e) => setEditGoalTarget(e.target.value)} min="0" className={`${inputClass} pl-10`} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Bentuk Tabungan</label>
                <select value={editGoalSavingsType} onChange={(e) => setEditGoalSavingsType(e.target.value as Goal["savingsType"])}
                  className={inputClass}>
                  <option value="FISIK">💵 Fisik (Uang Tunai)</option>
                  <option value="SALDO">💰 Saldo Digital</option>
                  <option value="REKSA_DANA">📈 Reksadana</option>
                  <option value="SAHAM">📊 Saham</option>
                  <option value="CRYPTO">₿ Crypto</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Warna</label>
                <div className="flex gap-2">
                  {colorOptions.map((c) => (
                    <button key={c.value} onClick={() => setEditGoalColor(c.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${editGoalColor === c.value ? 'border-zinc-900 dark:border-white scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c.value }} title={c.label} />
                  ))}
                </div>
              </div>
              <button onClick={handleEditGoal} disabled={saving || !editGoalName.trim() || !editGoalTarget}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* MODAL HAPUS GOAL */}
      {activeModal === "hapus-goal" && selectedGoal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200/50 dark:border-zinc-800/80 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Hapus Target</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                Yakin ingin menghapus target <strong>{selectedGoal.title}</strong>?<br />
                Akun tabungan dan riwayat transaksi juga akan dihapus.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActiveModal(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                Batal
              </button>
              <button onClick={handleDeleteGoal} disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {saving ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <SavingsForm
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        formSetor={formSetor}
        setFormSetor={setFormSetor}
        formTarik={formTarik}
        setFormTarik={setFormTarik}
        savingsAccounts={savingsAccounts}
        sourceAccounts={sourceAccounts}
        handleSetor={handleSetor}
        handleTarik={handleTarik}
        saving={saving}
      />
    </motion.div>
  )
}
