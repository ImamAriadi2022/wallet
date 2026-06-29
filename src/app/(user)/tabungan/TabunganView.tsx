"use client"

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Plus, Minus, TrendingUp } from "lucide-react"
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

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const SAVINGS_GOAL_TARGET = 50000000

export default function TabunganView() {
  const { accounts, transactions, updateAccountBalance, addTransaction } = useApp()
  const [activeModal, setActiveModal] = useState<"setor" | "tarik" | "transfer-investasi" | null>(null)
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
      .sort((a, b) => b.transactionDate.localeCompare(a.transactionDate))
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

  const openModal = (type: "setor" | "tarik" | "transfer-investasi" | null) => {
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
      userId: '',
      accountId: formSetor.accountId,
      category: 'Tabungan',
      description: "Setor Tabungan",
      amount,
      type: "INCOME",
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: formSetor.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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
      userId: '',
      accountId: formTarik.accountId,
      category: 'Tabungan',
      description: "Tarik Tabungan",
      amount,
      type: "EXPENSE",
      transactionDate: new Date().toISOString().slice(0, 10),
      notes: formTarik.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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
      userId: '',
      accountId: formTransfer.sourceId,
      category: 'Investasi',
      description: `Transfer ke Investasi (${dest?.name || "Akun Investasi"})`,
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

      <SavingsStatsCards
        savingsAccounts={savingsAccounts}
        transactions={transactions}
        totalSavings={totalSavings}
        SAVINGS_GOAL_TARGET={SAVINGS_GOAL_TARGET}
        savingsProgress={savingsProgress}
      />

      {/* ACTION BUTTONS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => openModal("setor")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Setor Tabungan</span>
        </button>
        <button
          onClick={() => openModal("tarik")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-red-650 hover:bg-red-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-red-600/20 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
          <span>Tarik Tabungan</span>
        </button>
        <button
          onClick={() => openModal("transfer-investasi")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white nx-btn-primary-solid px-5 py-3.5 rounded-xl transition-colors cursor-pointer"
        >
          <TrendingUp className="w-4 h-4" />
          <span>Transfer ke Investasi</span>
        </button>
      </motion.div>

      <SavingsTransactionList
        recentTransactions={recentTransactions}
        accounts={accounts}
      />

      <SavingsForm
        activeModal={activeModal}
        setActiveModal={setActiveModal}
        formSetor={formSetor}
        setFormSetor={setFormSetor}
        formTarik={formTarik}
        setFormTarik={setFormTarik}
        formTransfer={formTransfer}
        setFormTransfer={setFormTransfer}
        savingsAccounts={savingsAccounts}
        investmentAccounts={investmentAccounts}
        accounts={accounts}
        handleSetor={handleSetor}
        handleTarik={handleTarik}
        handleTransferInvestasi={handleTransferInvestasi}
        saving={saving}
      />
    </motion.div>
  )
}
