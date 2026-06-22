"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { CreditCard, Check, ShieldCheck, Download, ExternalLink, Lock, Unlock, AlertCircle, HelpCircle } from "lucide-react"

export default function BillingPage() {
  const { currentUser, featureFlags, setFeatureFlag, addActivityLog } = useApp()
  
  // Billing cycle
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("monthly")
  
  // Current plan selected in UI
  const [selectedPlan, setSelectedPlan] = useState<"Free" | "Pro" | "Team" | "AI Premium">(currentUser.plan)

  // Payment Form States
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [cardName, setCardName] = useState("")
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)

  // Mock Invoice History
  const [invoices, setInvoices] = useState([
    { id: "INV-2026-001", date: "2026-06-01", amount: "$9.00", status: "Paid" },
    { id: "INV-2026-002", date: "2026-05-01", amount: "$9.00", status: "Paid" },
    { id: "INV-2026-003", date: "2026-04-01", amount: "$9.00", status: "Paid" },
  ])

  // RENDER: Feature Flag Locked State
  if (!featureFlags.ENABLE_BILLING) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-full bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 text-violet-400 flex items-center justify-center mb-5 animate-bounce">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Modul Billing (Sistem Pembayaran) Terkunci</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-450 mt-2 max-w-sm leading-relaxed font-semibold">
          Fitur ini dinonaktifkan secara default oleh sistem Feature Flags monetisasi. Anda dapat mengaktifkannya di sini atau di menu Pengaturan.
        </p>
        <button
          onClick={() => setFeatureFlag("ENABLE_BILLING", true)}
          className="mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl px-5 py-3 text-xs font-bold shadow-lg shadow-violet-600/10 transition-all flex items-center gap-2"
        >
          <Unlock className="w-4 h-4" />
          <span>Aktifkan Fitur Billing</span>
        </button>
      </div>
    )
  }

  // Handle plan purchase activation
  const handleSelectPlan = (plan: "Free" | "Pro" | "Team" | "AI Premium") => {
    setSelectedPlan(plan)
    setShowPaymentModal(true)
  }

  // Handle Payment Submit
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardNumber || !expiry || !cvc || !cardName) return

    setProcessing(true)

    // Simulate Payment processing
    setTimeout(() => {
      setProcessing(false)
      setSuccess(true)
      
      // Update global user profile plan
      currentUser.plan = selectedPlan

      addActivityLog({
        id: `act-bill-${Date.now()}`,
        type: "FINANCE",
        title: `Plan diupgrade ke ${selectedPlan}`,
        description: `Upgrade lisensi akun berhasil diproses secara otomatis via Midtrans Sandboxed Gateway.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16)
      })

      // Add to mock invoice history
      const price = selectedPlan === "Pro" ? "$9.00" : selectedPlan === "Team" ? "$19.00" : selectedPlan === "AI Premium" ? "$29.00" : "$0.00"
      setInvoices((prev) => [
        {
          id: `INV-2026-0${prev.length + 1}`,
          date: new Date().toISOString().split("T")[0],
          amount: price,
          status: "Paid"
        },
        ...prev
      ])

      setTimeout(() => {
        setSuccess(false)
        setShowPaymentModal(false)
        setCardNumber("")
        setExpiry("")
        setCvc("")
        setCardName("")
      }, 1500)

    }, 2000)
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-violet-500" />
            Subscription & Billing
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
            Kelola lisensi akun, perbarui metode pembayaran, dan download invoice transaksi.
          </p>
        </div>

        {/* Cycle Toggle */}
        <div className="flex gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl self-start md:self-center">
          <button
            onClick={() => setBillingCycle("monthly")}
            className={`px-3.5 py-1.8 rounded-lg text-[10px] font-bold transition-all ${
              billingCycle === "monthly" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500"
            }`}
          >
            Bulanan
          </button>
          <button
            onClick={() => setBillingCycle("annually")}
            className={`px-3.5 py-1.8 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
              billingCycle === "annually" ? "bg-white dark:bg-zinc-850 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500"
            }`}
          >
            <span>Tahunan</span>
            <span className="text-[7px] font-black bg-emerald-500/10 text-emerald-500 px-1 py-0.2 rounded">Save 20%</span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            name: "Free",
            priceMonthly: 0,
            priceAnnually: 0,
            features: ["5 GB Cloud Storage", "Pelacakan Keuangan Dasar", "1 Workspace Pribadi", "Maksimal 3 Akun Dompet"],
            desc: "Gratis selamanya untuk personal."
          },
          {
            name: "Pro",
            priceMonthly: 9,
            priceAnnually: 7,
            features: ["20 GB Cloud Storage", "Analisis Keuangan Lanjutan", "Unlimited Akun Dompet", "Integrasi Goal & Wishlist", "NEXAI Advisor Dasar"],
            desc: "Sempurna untuk mengelola kekayaan individu."
          },
          {
            name: "Team",
            priceMonthly: 19,
            priceAnnually: 15,
            features: ["50 GB Cloud Storage", "Semua Fitur Pro", "Workspace Tim Kolaboratif", "Delegasi Tugas & Project Board", "Files Sharing Intuitif"],
            desc: "Ideal untuk tim kecil dan kolaborasi keluarga."
          },
          {
            name: "AI Premium",
            priceMonthly: 29,
            priceAnnually: 23,
            features: ["100 GB Cloud Storage", "Semua Fitur Team", "NEXAI Planner & Roadmap", "AI Advisor Finansial Penuh", "Enkripsi End-to-End Premium"],
            desc: "Dukungan penuh asisten kecerdasan AI."
          }
        ].map((plan) => {
          const isCurrent = currentUser.plan === plan.name
          const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceAnnually

          return (
            <div
              key={plan.name}
              className={`bg-white dark:bg-zinc-900 border rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden transition-all shadow-sm ${
                isCurrent 
                  ? "border-violet-600 dark:border-violet-500 ring-2 ring-violet-500/15" 
                  : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              {isCurrent && (
                <div className="absolute right-[-32px] top-[14px] rotate-45 bg-violet-600 text-white text-[8px] font-black uppercase py-1 px-8 tracking-wider text-center select-none shadow">
                  Aktif
                </div>
              )}

              <div>
                <h3 className="text-sm font-black text-zinc-900 dark:text-white">{plan.name}</h3>
                <p className="text-[10px] text-zinc-450 dark:text-zinc-400 mt-1 leading-relaxed">{plan.desc}</p>
                
                <div className="my-6">
                  <span className="text-2xl font-black text-zinc-900 dark:text-white">${price}</span>
                  <span className="text-[10px] text-zinc-400 font-bold"> / bulan</span>
                </div>

                <div className="w-full border-t border-zinc-100 dark:border-zinc-850 my-4" />

                <ul className="space-y-2.5 text-[10px] font-semibold text-zinc-650 dark:text-zinc-400">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full bg-zinc-100 dark:bg-zinc-850 text-zinc-500 rounded-xl py-2.5 text-xs font-bold border border-zinc-200 dark:border-zinc-800 cursor-not-allowed"
                  >
                    Plan Aktif
                  </button>
                ) : (
                  <button
                    onClick={() => handleSelectPlan(plan.name as "Free" | "Pro" | "Team" | "AI Premium")}
                    className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md shadow-violet-600/5"
                  >
                    Pilih {plan.name}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Invoice History */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Riwayat Pembayaran & Invoice</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-450 font-black uppercase text-[10px] tracking-wider pb-3">
                <th className="pb-3">Nomor Invoice</th>
                <th className="pb-3">Tanggal Tagihan</th>
                <th className="pb-3">Total Bayar</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Unduh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors">
                  <td className="py-3.5 text-zinc-900 dark:text-white">{inv.id}</td>
                  <td className="py-3.5 text-zinc-550 dark:text-zinc-400">{inv.date}</td>
                  <td className="py-3.5 text-zinc-900 dark:text-white font-bold">{inv.amount}</td>
                  <td className="py-3.5">
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide">
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => alert(`Invoice ${inv.id} sedang didownload (Simulasi PDF)`)}
                      className="text-violet-600 dark:text-violet-400 hover:text-violet-500 inline-flex items-center gap-1 text-[11px] font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Processing Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-violet-500" />
                Setup Pembayaran
              </h3>
              <button
                onClick={() => !processing && setShowPaymentModal(false)}
                className="text-xs font-bold text-zinc-400 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-6 space-y-3"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-2 animate-bounce">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Pembayaran Sukses!</h4>
                  <p className="text-[11px] text-zinc-450 max-w-xs mx-auto">Lisensi Anda telah diperbarui ke plan <span className="font-bold text-violet-500">{selectedPlan}</span> secara instan.</p>
                </motion.div>
              ) : (
                <motion.form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <div className="bg-zinc-50 dark:bg-zinc-950/60 p-3 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-xs font-semibold text-zinc-600 dark:text-zinc-450 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-violet-500 shrink-0" />
                    <span>Anda membeli plan <span className="text-zinc-900 dark:text-white font-bold">{selectedPlan}</span>. Masukkan mock data kartu kredit untuk memproses.</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Pemegang Kartu</label>
                    <input
                      type="text"
                      placeholder="Imam Ariadi"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      disabled={processing}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nomor Kartu Kredit</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      required
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      disabled={processing}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Masa Berlaku (MM/YY)</label>
                      <input
                        type="text"
                        placeholder="12/28"
                        required
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        disabled={processing}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">CVC</label>
                      <input
                        type="text"
                        placeholder="123"
                        required
                        maxLength={3}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        disabled={processing}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={processing || !cardNumber || !expiry || !cvc || !cardName}
                    className="w-full bg-violet-650 hover:bg-violet-600 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Memproses Pembayaran...</span>
                      </>
                    ) : (
                      <span>Bayar & Upgrade Instan</span>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}
