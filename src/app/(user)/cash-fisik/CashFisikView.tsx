"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { Smartphone, Plus, X } from "lucide-react"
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

const overlayVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
}

const drawerVariants = {
  hidden: { x: "100%" },
  show: { x: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
  exit: { x: "100%", transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
}

export default function CashFisikView() {
  const { accounts, transactions, updateAccountBalance, addTransaction, addAccount } = useApp()
  const [activeModal, setActiveModal] = useState<"tarik-tunai" | "tambah-akun" | null>(null)
  const [saving, setSaving] = useState(false)
  const [newAccount, setNewAccount] = useState({ name: "", initialBalance: "" })

  const cashAccounts = useMemo(
    () => accounts.filter((a) => a.type === "PHYSICAL_CASH"),
    [accounts]
  )

  const digitalAccounts = useMemo(
    () => accounts.filter((a) => a.type === "DIGITAL_BALANCE"),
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

  const [form2, setForm2] = useState({ sourceId: "", destId: "", amount: "", fee: "", notes: "" })

  const resetForm2 = () => {
    setForm2({
      sourceId: digitalAccounts[0]?.id || "",
      destId: cashAccounts[0]?.id || "",
      amount: "",
      fee: "",
      notes: "",
    })
  }

  const openModal = (type: "tarik-tunai" | "tambah-akun" | null) => {
    if (type === "tarik-tunai") resetForm2()
    if (type === "tambah-akun") setNewAccount({ name: "", initialBalance: "" })
    setActiveModal(type)
  }

  const handleTambahAkun = async () => {
    if (!newAccount.name) return
    setSaving(true)

    await addAccount({
      id: "",
      userId: "",
      name: newAccount.name,
      type: "PHYSICAL_CASH",
      balance: Number(newAccount.initialBalance) || 0,
      currency: "IDR",
      color: "#10b981",
      icon: "wallet",
      isArchived: false,
      createdAt: "",
      updatedAt: "",
    })

    setSaving(false)
    setActiveModal(null)
  }

  const handleTarikTunai = async () => {
    if (!form2.sourceId || !form2.destId || !form2.amount) return
    setSaving(true)

    const amount = Number(form2.amount)
    const fee = Number(form2.fee) || 0
    const source = accounts.find((a) => a.id === form2.sourceId)
    const dest = accounts.find((a) => a.id === form2.destId)

    const now = new Date().toISOString()
    const created = await addTransaction({
      id: "",
      userId: "",
      accountId: form2.sourceId,
      description: `Tarik Tunai ke ${dest?.name || "Dompet Fisik"}`,
      amount,
      type: "TRANSFER",
      category: "Transfer",
      transactionDate: now.slice(0, 10),
      notes: form2.notes || null,
      toAccountId: form2.destId,
      createdAt: "",
      updatedAt: "",
    })

    if (created) {
      if (fee > 0) {
        await addTransaction({
          id: "",
          userId: "",
          accountId: form2.sourceId,
          description: `Biaya Admin Tarik Tunai`,
          amount: fee,
          type: "EXPENSE",
          category: "Admin Bank",
          transactionDate: now.slice(0, 10),
          notes: null,
          toAccountId: null,
          createdAt: "",
          updatedAt: "",
        })
      }

      if (source) await updateAccountBalance(form2.sourceId, source.balance - amount - fee)
      if (dest) await updateAccountBalance(form2.destId, dest.balance + amount)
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

      <motion.div variants={itemVariants} className="flex gap-3">
        <button
          onClick={() => openModal("tambah-akun")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-emerald-600/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Akun</span>
        </button>
        <button
          onClick={() => openModal("tarik-tunai")}
          className="flex items-center justify-center gap-2 text-sm font-bold text-white bg-violet-600 hover:bg-violet-500 px-5 py-3.5 rounded-xl transition-colors shadow-lg shadow-violet-600/20 cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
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
        digitalAccounts={digitalAccounts}
        handleTarikTunai={handleTarikTunai}
        saving={saving}
      />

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
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                        Tambah Akun Fisik
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Tambah dompet fisik baru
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
                      value={newAccount.name}
                      onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                      placeholder="Contoh: Dompet Utama"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                      Saldo Awal
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={newAccount.initialBalance}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, "")
                        setNewAccount({ ...newAccount, initialBalance: raw })
                      }}
                      placeholder="Rp 0"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <button
                    onClick={handleTambahAkun}
                    disabled={saving || !newAccount.name}
                    className="w-full py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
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
    </motion.div>
  )
}
