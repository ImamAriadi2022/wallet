"use client"

import { useState } from "react"
import { useApp } from "@/context/AppContext"
import { CreditCard } from "lucide-react"
import BillingLocked from "./components/BillingLocked"
import BillingCycleToggle from "./components/BillingCycleToggle"
import BillingPricingCard from "./components/BillingPricingCard"
import BillingInvoiceTable from "./components/BillingInvoiceTable"
import BillingPaymentModal from "./components/BillingPaymentModal"

const plans = [
  {
    name: "Free",
    priceMonthly: 0,
    priceAnnually: 0,
    features: ["5 GB Cloud Storage", "Pelacakan Keuangan Dasar", "1 Workspace Pribadi", "Maksimal 3 Akun Dompet"],
    desc: "Gratis selamanya untuk personal.",
  },
  {
    name: "Pro",
    priceMonthly: 9,
    priceAnnually: 7,
    features: ["20 GB Cloud Storage", "Analisis Keuangan Lanjutan", "Unlimited Akun Dompet", "Integrasi Goal & Wishlist", "NEXAI Advisor Dasar"],
    desc: "Sempurna untuk mengelola kekayaan individu.",
  },
  {
    name: "Team",
    priceMonthly: 19,
    priceAnnually: 15,
    features: ["50 GB Cloud Storage", "Semua Fitur Pro", "Workspace Tim Kolaboratif", "Delegasi Tugas & Project Board", "Files Sharing Intuitif"],
    desc: "Ideal untuk tim kecil dan kolaborasi keluarga.",
  },
  {
    name: "AI Premium",
    priceMonthly: 29,
    priceAnnually: 23,
    features: ["100 GB Cloud Storage", "Semua Fitur Team", "NEXAI Planner & Roadmap", "AI Advisor Finansial Penuh", "Enkripsi End-to-End Premium"],
    desc: "Dukungan penuh asisten kecerdasan AI.",
  },
]

export default function BillingView() {
  const { currentUser, featureFlags, setFeatureFlag, addActivityLog } = useApp()
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annually">("monthly")
  const [selectedPlan, setSelectedPlan] = useState<string>(currentUser.plan)
  const [showPayment, setShowPayment] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [invoices, setInvoices] = useState([
    { id: "INV-2026-001", date: "2026-06-01", amount: "$9.00", status: "Paid" },
    { id: "INV-2026-002", date: "2026-05-01", amount: "$9.00", status: "Paid" },
    { id: "INV-2026-003", date: "2026-04-01", amount: "$9.00", status: "Paid" },
  ])

  if (!featureFlags.ENABLE_BILLING) {
    return <BillingLocked onActivate={() => setFeatureFlag("ENABLE_BILLING", true)} />
  }

  const handleSelectPlan = (name: string) => {
    setSelectedPlan(name)
    setShowPayment(true)
  }

  const handlePayment = () => {
    setProcessing(true)
    setTimeout(() => {
      setProcessing(false)
      currentUser.plan = selectedPlan as "Free" | "Pro" | "Team" | "AI Premium"
      addActivityLog({
        id: `act-bill-${Date.now()}`,
        type: "FINANCE",
        title: `Plan diupgrade ke ${selectedPlan}`,
        description: "Upgrade lisensi akun berhasil diproses secara otomatis via Midtrans Sandboxed Gateway.",
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })
      const price = selectedPlan === "Pro" ? "$9.00" : selectedPlan === "Team" ? "$19.00" : selectedPlan === "AI Premium" ? "$29.00" : "$0.00"
      setInvoices((prev) => [
        { id: `INV-2026-0${prev.length + 1}`, date: new Date().toISOString().split("T")[0], amount: price, status: "Paid" },
        ...prev,
      ])
    }, 2000)
  }

  return (
    <div className="space-y-8 pb-10">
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
        <BillingCycleToggle billingCycle={billingCycle} onChange={setBillingCycle} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <BillingPricingCard
            key={plan.name}
            plan={plan}
            billingCycle={billingCycle}
            isCurrent={currentUser.plan === plan.name}
            onSelect={handleSelectPlan}
          />
        ))}
      </div>

      <BillingInvoiceTable invoices={invoices} />

      <BillingPaymentModal
        open={showPayment}
        selectedPlan={selectedPlan}
        processing={processing}
        onClose={() => setShowPayment(false)}
        onSubmit={handlePayment}
      />
    </div>
  )
}
