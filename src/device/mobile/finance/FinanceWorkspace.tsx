"use client"

import React, { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import { formatCurrency, formatDate } from "@/lib/formatter"
import { cn } from "@/design-system/shared/utilities/cn"
import {
  ArrowLeft, Wallet, TrendingUp, TrendingDown, BarChart3, Plus, X,
  PiggyBank, HandCoins, Gift, PlusCircle, Calendar, MapPin, Sparkles,
  User, Tag, FileText, Banknote, ListFilter
} from "lucide-react"

import type { Goal, Debt, GoalCategory } from "@/types"
import { useFinance as useDesktopFinance } from "@/app/(user)/finance/hooks/useFinance"

import DashboardTab from "./components/DashboardTab"
import TransactionsTab from "./components/TransactionsTab"
import SavingsTab from "./components/SavingsTab"
import DebtsTab from "./components/DebtsTab"
import KondanganTab from "./components/KondanganTab"

import TransactionModal from "./components/TransactionModal"
import GoalModal from "./components/GoalModal"
import GoalProgressModal from "./components/GoalProgressModal"
import DebtModal from "./components/DebtModal"
import PayDebtModal from "./components/PayDebtModal"
import KondanganModal from "./components/KondanganModal"

type TabId = "dashboard" | "transactions" | "savings" | "debts" | "kondangan"

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

function todayString() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export default function MobileFinanceWorkspace() {
  const {
    accounts,
    transactions,
    goals,
    debts,
    weddingEvents,
    addTransaction,
    addWeddingEvent,
    addDebt,
    payDebt,
    addGoal,
    addGoalProgress,
    refreshAccounts,
    refreshTransactions,
    refreshGoals,
    refreshDebts,
    refreshWeddingEvents
  } = useApp()

  const { setActiveCategory } = useCategory()
  const [activeTab, setActiveTab] = useState<TabId>("dashboard")

  // Fetch/refresh data on mount
  useEffect(() => {
    refreshAccounts()
    refreshTransactions()
    refreshGoals()
    refreshDebts()
    refreshWeddingEvents()
  }, [refreshAccounts, refreshTransactions, refreshGoals, refreshDebts, refreshWeddingEvents])

  // Modals state
  const [txnModalOpen, setTxnModalOpen] = useState(false)
  const [goalModalOpen, setGoalModalOpen] = useState(false)
  const [progressModalOpen, setProgressModalOpen] = useState<Goal | null>(null) // holds Goal object or null
  const [debtModalOpen, setDebtModalOpen] = useState(false)
  const [payDebtModalOpen, setPayDebtModalOpen] = useState<Debt | null>(null) // holds Debt object or null
  const [kondanganModalOpen, setKondanganModalOpen] = useState(false)

  // Forms state
  const [txnForm, setTxnForm] = useState({
    description: "",
    amount: "",
    type: "EXPENSE",
    accountId: "",
    transactionDate: todayString(),
    notes: ""
  })
  const [goalForm, setGoalForm] = useState({
    title: "",
    targetValue: "",
    dueDate: todayString()
  })
  const [progressForm, setProgressForm] = useState({
    amount: ""
  })
  const [debtForm, setDebtForm] = useState({
    name: "",
    amount: "",
    type: "DEBT",
    dueDate: todayString(),
    notes: ""
  })
  const [payDebtForm, setPayDebtForm] = useState({
    amount: ""
  })
  const [kondanganForm, setKondanganForm] = useState({
    personName: "",
    eventType: "Pernikahan",
    eventDate: todayString(),
    location: "",
    amount: "",
    accountId: "",
    notes: ""
  })

  // Calculations from desktop backend hook
  const {
    netWorth,
    cashFisik,
    saldoDigital,
    tabungan,
    monthlyIncome,
    monthlyExpense,
  } = useDesktopFinance()

  const balance = useMemo(() => cashFisik + saldoDigital, [cashFisik, saldoDigital])

  const activeGoals = useMemo(
    () => (goals || []).filter((g) => g && g.category === "FINANCE" && g.status !== "COMPLETED" && g.status !== "CANCELLED"),
    [goals]
  )

  const activeDebtsList = useMemo(
    () => (debts || []).filter((d) => d && d.status !== "PAID"),
    [debts]
  )
  const totalHutang = useMemo(
    () => (debts || []).filter((d) => d && d.type === "DEBT" && d.status !== "PAID").reduce((s, d) => s + (d.remainingAmount || 0), 0),
    [debts]
  )
  const totalPiutang = useMemo(
    () => (debts || []).filter((d) => d && d.type === "RECEIVABLE" && d.status !== "PAID").reduce((s, d) => s + (d.remainingAmount || 0), 0),
    [debts]
  )

  const totalKondanganSpent = useMemo(
    () => (weddingEvents || []).reduce((s, w) => s + (w?.amount || 0), 0),
    [weddingEvents]
  )
  const jumlahAcara = useMemo(() => (weddingEvents || []).length, [weddingEvents])
  const rataRataKondangan = useMemo(() => (jumlahAcara > 0 ? totalKondanganSpent / jumlahAcara : 0), [totalKondanganSpent, jumlahAcara])
  const currentYear = new Date().getFullYear()
  const pengeluaranTahunIni = useMemo(
    () => (weddingEvents || [])
      .filter((e) => e && new Date(e.eventDate).getFullYear() === currentYear)
      .reduce((sum, e) => sum + e.amount, 0),
    [weddingEvents, currentYear]
  )

  // Transaction Filters
  const [txnFilter, setTxnFilter] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL")
  const filteredTxns = useMemo(() => {
    return transactions.filter((t) => {
      if (txnFilter === "ALL") return true
      return t.type === txnFilter
    })
  }, [transactions, txnFilter])

  // Payment Accounts for Select Forms
  const paymentAccounts = useMemo(() => accounts.filter((a) => !a.isArchived && a.type !== "DIGITAL_SAVINGS"), [accounts])

  // Set default account when modal opens
  useEffect(() => {
    if (paymentAccounts.length > 0) {
      if (!txnForm.accountId) setTxnForm(prev => ({ ...prev, accountId: paymentAccounts[0].id }))
      if (!kondanganForm.accountId) setKondanganForm(prev => ({ ...prev, accountId: paymentAccounts[0].id }))
    }
  }, [paymentAccounts, txnForm.accountId, kondanganForm.accountId])

  // Handlers
  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!txnForm.description.trim() || !txnForm.amount || !txnForm.accountId) return

    const amount = Number(txnForm.amount)
    const newTxn = {
      id: generateId(),
      userId: "",
      accountId: txnForm.accountId,
      category: txnForm.type === "INCOME" ? "Pemasukan" : "Pengeluaran",
      description: txnForm.description.trim(),
      amount,
      type: txnForm.type as "INCOME" | "EXPENSE",
      transactionDate: txnForm.transactionDate,
      notes: txnForm.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const saved = await addTransaction(newTxn)
    if (saved) {
      setTxnModalOpen(false)
      setTxnForm({
        description: "",
        amount: "",
        type: "EXPENSE",
        accountId: paymentAccounts.length > 0 ? paymentAccounts[0].id : "",
        transactionDate: todayString(),
        notes: ""
      })
    }
  }

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!goalForm.title.trim() || !goalForm.targetValue) return

    const newGoal: Goal = {
      id: generateId(),
      title: goalForm.title.trim(),
      targetValue: Number(goalForm.targetValue),
      currentValue: 0,
      targetDate: goalForm.dueDate || undefined,
      status: "ACTIVE",
      category: "FINANCE" as GoalCategory,
    }

    await addGoal(newGoal)
    setGoalModalOpen(false)
    setGoalForm({
      title: "",
      targetValue: "",
      dueDate: todayString()
    })
  }

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!progressModalOpen || !progressForm.amount) return

    await addGoalProgress(progressModalOpen.id, Number(progressForm.amount))
    setProgressModalOpen(null)
    setProgressForm({ amount: "" })
  }

  const handleSaveDebt = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!debtForm.name.trim() || !debtForm.amount) return

    const amount = Number(debtForm.amount)
    const newDebt = {
      id: generateId(),
      userId: "",
      type: debtForm.type,
      name: debtForm.name.trim(),
      amount,
      remainingAmount: amount,
      dueDate: debtForm.dueDate || null,
      status: "ACTIVE",
      notes: debtForm.notes || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    await addDebt(newDebt)
    setDebtModalOpen(false)
    setDebtForm({
      name: "",
      amount: "",
      type: "DEBT",
      dueDate: todayString(),
      notes: ""
    })
  }

  const handlePayDebt = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!payDebtModalOpen || !payDebtForm.amount) return

    await payDebt(payDebtModalOpen.id, Number(payDebtForm.amount))
    setPayDebtModalOpen(null)
    setPayDebtForm({ amount: "" })
  }

  const handleSaveKondangan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!kondanganForm.personName.trim() || !kondanganForm.amount || !kondanganForm.accountId) return

    const amount = Number(kondanganForm.amount)
    const newEvent = {
      personName: kondanganForm.personName.trim(),
      eventType: kondanganForm.eventType,
      eventDate: kondanganForm.eventDate,
      location: kondanganForm.location,
      amount,
      accountId: kondanganForm.accountId,
      notes: kondanganForm.notes || undefined
    }

    const transaction = {
      id: generateId(),
      userId: "",
      accountId: kondanganForm.accountId,
      category: "Kondangan",
      description: `Kondangan - ${kondanganForm.personName.trim()}`,
      amount,
      type: "EXPENSE" as const,
      transactionDate: kondanganForm.eventDate,
      notes: kondanganForm.notes || null,
      toAccountId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    await addWeddingEvent(newEvent)
    await addTransaction(transaction)

    setKondanganModalOpen(false)
    setKondanganForm({
      personName: "",
      eventType: "Pernikahan",
      eventDate: todayString(),
      location: "",
      amount: "",
      accountId: paymentAccounts.length > 0 ? paymentAccounts[0].id : "",
      notes: ""
    })
  }

  const tabsConfig = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "transactions", label: "Transaksi", icon: Wallet },
    { id: "savings", label: "Tabungan", icon: PiggyBank },
    { id: "debts", label: "Hutang", icon: HandCoins },
    { id: "kondangan", label: "Kondangan", icon: Gift }
  ] as const

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-36 text-[var(--text-primary)] relative"
    >
      {/* Header */}
      <div className="px-4 pt-6 pb-3 flex items-center justify-between border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <button onClick={() => setActiveCategory("home")} className="hover:text-violet-400 transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <div>
            <h1 className="text-lg font-black tracking-tight">Finance Dashboard</h1>
            <p className="text-[10px] text-[var(--text-tertiary)] font-semibold uppercase tracking-wider">Mobile Hub</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] font-black text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Live
        </div>
      </div>

      {/* Main View Container */}
      <div className="p-4 flex-1">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <DashboardTab
              netWorth={netWorth}
              monthlyIncome={monthlyIncome}
              monthlyExpense={monthlyExpense}
              balance={balance}
              tabungan={tabungan}
              activeGoalsCount={activeGoals.length}
              totalHutang={totalHutang}
              totalPiutang={totalPiutang}
              activeDebtsCount={activeDebtsList.length}
              totalKondanganSpent={totalKondanganSpent}
              weddingEventsCount={weddingEvents.length}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "transactions" && (
            <TransactionsTab
              filteredTxns={filteredTxns}
              txnFilter={txnFilter}
              setTxnFilter={setTxnFilter}
              setTxnModalOpen={setTxnModalOpen}
            />
          )}

          {activeTab === "savings" && (
            <SavingsTab
              activeGoals={activeGoals}
              setGoalModalOpen={setGoalModalOpen}
              setProgressModalOpen={setProgressModalOpen}
            />
          )}

          {activeTab === "debts" && (
            <DebtsTab
              activeDebtsList={activeDebtsList}
              setDebtModalOpen={setDebtModalOpen}
              setPayDebtModalOpen={setPayDebtModalOpen}
            />
          )}

          {activeTab === "kondangan" && (
            <KondanganTab
              weddingEvents={weddingEvents}
              setKondanganModalOpen={setKondanganModalOpen}
              totalKondanganSpent={totalKondanganSpent}
              rataRataKondangan={rataRataKondangan}
              jumlahAcara={jumlahAcara}
              pengeluaranTahunIni={pengeluaranTahunIni}
            />
          )}
        </AnimatePresence>
      </div>

      {/* ================= MODALS SECTION ================= */}

      {/* ================= MODALS SECTION ================= */}
      <AnimatePresence>
        {txnModalOpen && (
          <TransactionModal
            isOpen={txnModalOpen}
            onClose={() => setTxnModalOpen(false)}
            handleSaveTransaction={handleSaveTransaction}
            txnForm={txnForm}
            setTxnForm={setTxnForm}
            paymentAccounts={paymentAccounts}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {goalModalOpen && (
          <GoalModal
            isOpen={goalModalOpen}
            onClose={() => setGoalModalOpen(false)}
            handleSaveGoal={handleSaveGoal}
            goalForm={goalForm}
            setGoalForm={setGoalForm}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {progressModalOpen && (
          <GoalProgressModal
            goal={progressModalOpen}
            onClose={() => setProgressModalOpen(null)}
            handleAddProgress={handleAddProgress}
            progressForm={progressForm}
            setProgressForm={setProgressForm}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {debtModalOpen && (
          <DebtModal
            isOpen={debtModalOpen}
            onClose={() => setDebtModalOpen(false)}
            handleSaveDebt={handleSaveDebt}
            debtForm={debtForm}
            setDebtForm={setDebtForm}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {payDebtModalOpen && (
          <PayDebtModal
            debt={payDebtModalOpen}
            onClose={() => setPayDebtModalOpen(null)}
            handlePayDebt={handlePayDebt}
            payDebtForm={payDebtForm}
            setPayDebtForm={setPayDebtForm}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {kondanganModalOpen && (
          <KondanganModal
            isOpen={kondanganModalOpen}
            onClose={() => setKondanganModalOpen(false)}
            handleSaveKondangan={handleSaveKondangan}
            kondanganForm={kondanganForm}
            setKondanganForm={setKondanganForm}
            paymentAccounts={paymentAccounts}
          />
        )}
      </AnimatePresence>
      {/* Bottom Sub-Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[var(--surface)] border-t border-[var(--border)] backdrop-blur-md px-2 py-2 flex items-center justify-around">
        {tabsConfig.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-bold transition-all shrink-0",
                active ? "text-violet-400" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className="w-4.5 h-4.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
