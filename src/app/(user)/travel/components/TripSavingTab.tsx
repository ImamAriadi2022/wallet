"use client"

import { useState } from "react"
import { PiggyBank, Wallet, ArrowRightLeft, Landmark, Smartphone, Banknote } from "lucide-react"
import { Trip, Account } from "@/types"
import { formatCurrency } from "@/lib/formatter"

interface TripSavingTabProps {
  selectedTrip: Trip
  accounts: Account[]
  onAddSaving: (tripId: string, amount: number, accountId: string) => Promise<void>
}

const accountTypeIcons: Record<string, React.ElementType> = {
  PHYSICAL_CASH: Banknote,
  DIGITAL_BALANCE: Smartphone,
  DIGITAL_SAVINGS: Smartphone,
  BANK: Landmark,
  EWALLET: Wallet,
  INVESTMENT: ArrowRightLeft,
  CRYPTO: ArrowRightLeft,
  US_STOCK: ArrowRightLeft,
  OTHER: Wallet,
}

const accountTypeLabels: Record<string, string> = {
  PHYSICAL_CASH: "Saldo Fisik",
  DIGITAL_BALANCE: "Saldo Digital",
  DIGITAL_SAVINGS: "Tabungan Digital",
  BANK: "Rekening Bank",
  EWALLET: "E-Wallet",
  INVESTMENT: "Investasi",
  CRYPTO: "Crypto",
  US_STOCK: "Saham US",
  OTHER: "Lainnya",
}

export default function TripSavingTab({ selectedTrip, accounts, onAddSaving }: TripSavingTabProps) {
  const [selectedAccountId, setSelectedAccountId] = useState("")
  const [amount, setAmount] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)
  const [saving, setSaving] = useState(false)

  const activeAccounts = accounts.filter((a) => !a.isArchived)
  const budget = selectedTrip.budget || 0
  const saved = selectedTrip.savedAmount || 0
  const progress = budget > 0 ? Math.min((saved / budget) * 100, 100) : 0
  const remaining = Math.max(budget - saved, 0)

  const selectedAccount = activeAccounts.find((a) => a.id === selectedAccountId)

  const handleSave = async () => {
    const num = Number(amount)
    if (!selectedAccountId || !num || num <= 0) return
    if (selectedAccount && num > selectedAccount.balance) return
    setSaving(true)
    try {
      await onAddSaving(selectedTrip.id, num, selectedAccountId)
      setAmount("")
      setSelectedAccountId("")
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 2500)
    } catch (e) {
      console.error("[TripSavingTab] Save failed:", e)
    } finally {
      setSaving(false)
    }
  }

  const groupedAccounts = activeAccounts.reduce<Record<string, Account[]>>((acc, a) => {
    const label = accountTypeLabels[a.type] || "Lainnya"
    if (!acc[label]) acc[label] = []
    acc[label].push(a)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Target Anggaran</span>
          <p className="text-xl font-black text-zinc-900 dark:text-white mt-1">{formatCurrency(budget)}</p>
        </div>
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Telah Ditabung</span>
          <p className="text-xl font-black text-amber-500 mt-1">{formatCurrency(saved)}</p>
        </div>
        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl">
          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Sisa Target</span>
          <p className="text-xl font-black text-violet-650 dark:text-violet-400 mt-1">{formatCurrency(remaining)}</p>
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl space-y-3">
        <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
          <span>Progress Tabungan</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        <div className="w-full h-3.5 rounded-full bg-zinc-200 dark:bg-zinc-900 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              saved >= budget ? "bg-emerald-500" : "bg-gradient-to-r from-amber-500 to-amber-400"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl space-y-4">
        <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
          <PiggyBank className="w-4 h-4 text-amber-500" />
          Setor Tabungan
        </h4>

        <div>
          <label className="text-[10px] uppercase font-black tracking-wider text-zinc-400 mb-1.5 block">
            Pilih Dompet / Akun Sumber
          </label>
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
          >
            <option value="">Pilih Akun</option>
            {Object.entries(groupedAccounts).map(([group, accs]) => (
              <optgroup key={group} label={group}>
                {accs.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} — {formatCurrency(a.balance)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {selectedAccount && (
            <p className="text-[10px] text-zinc-400 font-medium mt-1">
              Saldo tersedia: <span className="text-zinc-900 dark:text-white font-bold">{formatCurrency(selectedAccount.balance)}</span>
            </p>
          )}
        </div>

        <div>
          <label className="text-[10px] uppercase font-black tracking-wider text-zinc-400 mb-1.5 block">
            Nominal Setoran
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^0-9]/g, "")
              setAmount(raw)
            }}
            placeholder="Rp 0"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
          />
          {selectedAccount && Number(amount) > selectedAccount.balance && (
            <p className="text-[10px] text-red-500 font-semibold mt-1">Nominal melebihi saldo akun!</p>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={!selectedAccountId || !amount || Number(amount) <= 0 || saving || (selectedAccount ? Number(amount) > selectedAccount.balance : false)}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <PiggyBank className="w-4 h-4" />
          {saving ? "Menyimpan..." : "Setor Tabungan"}
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-5 rounded-2xl space-y-3">
        <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Daftar Akun & Saldo</h4>
        <div className="space-y-2">
          {Object.entries(groupedAccounts).map(([group, accs]) => (
            <div key={group}>
              <h5 className="text-[10px] font-black text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                {group}
              </h5>
              {accs.map((a) => {
                const Icon = accountTypeIcons[a.type] || Wallet
                return (
                  <div key={a.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900">
                    <div className="flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-xs font-semibold text-zinc-900 dark:text-white">{a.name}</span>
                    </div>
                    <span className="text-xs font-black text-zinc-700 dark:text-zinc-300">{formatCurrency(a.balance)}</span>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {showSuccess && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Tabungan berhasil disimpan
        </div>
      )}
    </div>
  )
}
