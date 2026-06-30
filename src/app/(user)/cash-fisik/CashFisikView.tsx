"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Minus } from "lucide-react"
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

export default function CashFisikView() {
  const { accounts, transactions, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<"tarik-tunai" | null>(null)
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

  const [form2, setForm2] = useState({ accountId: "", amount: "", notes: "" })

  const resetForm2 = () => {
    setForm2({
      accountId: cashAccounts[0]?.id || "",
      amount: "",
      notes: "",
    })
  }

  const openModal = (type: "tarik-tunai" | null) => {
    if (type === "tarik-tunai") resetForm2()
    setActiveModal(type)
  }

  const handleTarikTunai = async () => {
    if (!form2.accountId || !form2.amount) return
    setSaving(true)

    const amount = Number(form2.amount)
    const account = accounts.find((a) => a.id === form2.accountId)

    const now = new Date().toISOString()
    const created = await addTransaction({
      id: "",
      userId: "",
      accountId: form2.accountId,
      description: "Tarik Tunai Fisik",
      amount,
      type: "EXPENSE",
      category: "General",
      transactionDate: now.slice(0, 10),
      notes: form2.notes || null,
      toAccountId: null,
      createdAt: "",
      updatedAt: "",
    })

    if (created && account) {
      await updateAccountBalance(form2.accountId, account.balance - amount)
    }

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

      {/* ACTION BUTTON */}
      <motion.div variants={itemVariants} className="flex">
        <button
          onClick={() => openModal("tarik-tunai")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-red-600/20 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
          <span>Tarik Tunai</span>
        </button>
      </motion.div>

      <CashTransactionList
        recentTransactions={recentTransactions}
        accounts={accounts}
      />

      <CashForm
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        form2={form2}
        setForm2={setForm2}
        cashAccounts={cashAccounts}
        handleTarikTunai={handleTarikTunai}
        saving={saving}
      />
    </motion.div>
  )
}
