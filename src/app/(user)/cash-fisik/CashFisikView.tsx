"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Plus, Minus, ArrowRightLeft } from "lucide-react"
import CashStatsCards from "./components/CashStatsCards"
import CashTransactionList from "./components/CashTransactionList"
import CashForm from "./components/CashForm"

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

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export default function CashFisikView() {
  const { accounts, transactions, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<"tambah-saldo" | "tarik-tunai" | "transfer" | null>(null)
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
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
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

  const openModal = (type: "tambah-saldo" | "tarik-tunai" | "transfer" | null) => {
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

    const now = new Date().toISOString()
    addTransaction({
      id: genId(),
      userId: "",
      accountId: form1.accountId,
      description: "Tambah Saldo Fisik",
      amount,
      type: "INCOME",
      category: "General",
      transactionDate: now.slice(0, 10),
      notes: form1.notes || null,
      toAccountId: null,
      createdAt: now,
      updatedAt: now,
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

    const now = new Date().toISOString()
    addTransaction({
      id: genId(),
      userId: "",
      accountId: form2.accountId,
      description: "Tarik Tunai Fisik",
      amount,
      type: "EXPENSE",
      category: "General",
      transactionDate: now.slice(0, 10),
      notes: form2.notes || null,
      toAccountId: null,
      createdAt: now,
      updatedAt: now,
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

    const now = new Date().toISOString()
    addTransaction({
      id: genId(),
      userId: "",
      accountId: form3.sourceId,
      description: `Transfer ke ${dest?.name || "Akun Lain"}`,
      amount,
      type: "TRANSFER",
      category: "Transfer",
      transactionDate: now.slice(0, 10),
      notes: form3.notes || null,
      toAccountId: form3.destId || null,
      createdAt: now,
      updatedAt: now,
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

      <CashStatsCards
        cashAccounts={cashAccounts}
        transactions={transactions}
        totalCash={totalCash}
      />

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => openModal("tambah-saldo")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Saldo</span>
        </button>
        <button
          onClick={() => openModal("tarik-tunai")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-red-600/20 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
          <span>Tarik Tunai</span>
        </button>
        <button
          onClick={() => openModal("transfer")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white nx-btn-primary-solid px-5 py-3.5 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Transfer</span>
        </button>
      </motion.div>

      <CashTransactionList
        recentTransactions={recentTransactions}
        accounts={accounts}
      />

      <CashForm
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        form1={form1}
        setForm1={setForm1}
        form2={form2}
        setForm2={setForm2}
        form3={form3}
        setForm3={setForm3}
        cashAccounts={cashAccounts}
        digitalAccounts={digitalAccounts}
        accounts={accounts}
        handleTambahSaldo={handleTambahSaldo}
        handleTarikTunai={handleTarikTunai}
        handleTransfer={handleTransfer}
        saving={saving}
      />
    </motion.div>
  )
}
