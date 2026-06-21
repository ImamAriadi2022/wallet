"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import {
  Plane, MapPin, CalendarRange, Wallet, TrendingUp, PiggyBank, 
  Plus, X, Coins, Sparkles, Send, CheckCircle2, ChevronRight, Edit2
} from "lucide-react"
import { Trip } from "@/types"

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.15 } },
}

const TravelPage = () => {
  const { 
    trips, addTrip, addTripExpense, addTripSaving, 
    setTripStatus, accounts, logAIFeedback 
  } = useApp()

  const [showAddModal, setShowAddModal] = useState(false)
  const [showSavingModal, setShowSavingModal] = useState<string | null>(null)
  const [showExpenseModal, setShowExpenseModal] = useState<string | null>(null)
  
  interface TravelAIBreakdown {
    tripId: string;
    destination: string;
    budgetTotal: number;
    breakdown: {
      akomodasi: number;
      konsumsi: number;
      darurat: number;
      transportasi: number;
    };
    catatanAI: string;
  }

  // AI Modal States
  const [showAIModal, setShowAIModal] = useState<string | null>(null)
  const [originalAIBreakdown, setOriginalAIBreakdown] = useState<TravelAIBreakdown | null>(null)
  const [editedAIBreakdown, setEditedAIBreakdown] = useState<TravelAIBreakdown | null>(null)
  const [aiRevisionReason, setAiRevisionReason] = useState("")

  // Form states
  const [newTrip, setNewTrip] = useState({ name: "", destination: "", budget: "", startDate: "", endDate: "" })
  const [savingAmount, setSavingAmount] = useState("")
  const [savingSourceAccount, setSavingSourceAccount] = useState("")
  const [expenseAmount, setExpenseAmount] = useState("")

  const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0)
  const totalSpent = trips.reduce((sum, t) => sum + t.spent, 0)
  const totalSavings = trips.reduce((sum, t) => sum + (t.savings || 0), 0)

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

  const getTripProgress = (savings: number, budget: number) => {
    if (budget === 0) return 0
    return (savings / budget) * 100
  }

  const handleAddTrip = () => {
    if (!newTrip.name || !newTrip.destination || !newTrip.budget || !newTrip.startDate || !newTrip.endDate) return
    addTrip({
      id: "trip-" + Date.now().toString(36),
      name: newTrip.name,
      destination: newTrip.destination,
      budget: Number(newTrip.budget),
      spent: 0,
      savings: 0,
      status: "Saving",
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
    })
    setNewTrip({ name: "", destination: "", budget: "", startDate: "", endDate: "" })
    setShowAddModal(false)
  }

  const handleAddSaving = (tripId: string) => {
    if (!savingAmount || !savingSourceAccount) return
    addTripSaving(tripId, Number(savingAmount), savingSourceAccount)
    setSavingAmount("")
    setSavingSourceAccount("")
    setShowSavingModal(null)
  }

  const handleAddExpense = (tripId: string) => {
    if (!expenseAmount) return
    addTripExpense(tripId, Number(expenseAmount))
    setExpenseAmount("")
    setShowExpenseModal(null)
  }

  // Trigger AI Budget Roadmap Simulation (Bahasa Indonesia)
  const handleTriggerAIBudget = (trip: Trip) => {
    const defaultBreakdown = {
      tripId: trip.id,
      destination: trip.destination,
      budgetTotal: trip.budget,
      breakdown: {
        akomodasi: Math.round(trip.budget * 0.40),
        konsumsi: Math.round(trip.budget * 0.30),
        darurat: Math.round(trip.budget * 0.15),
        transportasi: Math.round(trip.budget * 0.15)
      },
      catatanAI: `Simulasi Anggaran Rencana Perjalanan ke ${trip.destination}: Alokasi terbesar diatur pada akomodasi (40%) untuk memastikan kenyamanan tempat menginap.`
    }
    setOriginalAIBreakdown(defaultBreakdown)
    setEditedAIBreakdown(JSON.parse(JSON.stringify(defaultBreakdown))) // Clone for editing
    setAiRevisionReason("")
    setShowAIModal(trip.id)
  }

  // Save AI feedback dataset
  const handleSaveAIFeedback = () => {
    logAIFeedback("travel_budget", originalAIBreakdown, {
      ...editedAIBreakdown,
      revisionReason: aiRevisionReason || "Penyelarasan preferensi anggaran pengguna biasa"
    })
    alert("Revisi anggaran cerdas Anda berhasil disimpan ke dataset umpan balik AI Learning!")
    setShowAIModal(null)
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Saving":
        return "bg-amber-500/10 border-amber-500/20 text-amber-500"
      case "Ready":
        return "bg-blue-500/10 border-blue-500/20 text-blue-500"
      case "Active":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 font-bold"
      case "Completed":
        return "bg-zinc-550/10 border-zinc-500/20 text-zinc-500"
      default:
        return "bg-zinc-100 text-zinc-650"
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Plane className="w-8 h-8 text-violet-500 animate-pulse" />
            Travel Budget
          </h2>
          <p className="text-zinc-550 dark:text-zinc-400 mt-1 text-xs font-semibold leading-relaxed">
            Kelola alokasi dana traveling berdasarkan fase: Menabung &rarr; Siap Berangkat &rarr; Trip Aktif &rarr; Selesai.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md"
        >
          <Plus className="w-4 h-4" />
          Rencanakan Trip
        </button>
      </motion.div>

      {/* OVERALL STATS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
              Total Budget Rencana
            </span>
            <Wallet className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-xl font-black text-zinc-900 dark:text-white">
            {formatCurrency(totalBudget)}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
              Total Tabungan Terkumpul
            </span>
            <PiggyBank className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-black text-amber-600 dark:text-amber-400">
            {formatCurrency(totalSavings)}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-550">
              Total Pengeluaran Trip
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </motion.div>

      {/* TRIPS LIST */}
      <motion.div variants={itemVariants} className="space-y-5">
        {trips.map((trip) => {
          const progress = getTripProgress(trip.savings || 0, trip.budget)
          const remainingToSave = Math.max(0, trip.budget - (trip.savings || 0))
          const remainingSpent = (trip.savings || 0) - trip.spent

          return (
            <div
              key={trip.id}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-zinc-200/20 shrink-0">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                        {trip.name}
                      </h3>
                      <span className={`text-[9px] font-black uppercase tracking-wide border px-2 py-0.5 rounded-full ${getStatusBadgeClass(trip.status)}`}>
                        {trip.status === "Saving" ? "Fase Menabung" : 
                         trip.status === "Ready" ? "Siap Berangkat" : 
                         trip.status === "Active" ? "Trip Aktif" : "Selesai"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-zinc-400 mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-red-500/80" />
                        {trip.destination}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <CalendarRange className="w-3 h-3" />
                        {formatShortDate(trip.startDate)} - {formatShortDate(trip.endDate)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 sm:text-right text-xs font-bold text-zinc-650 dark:text-zinc-350">
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase tracking-wider block font-semibold">Target Budget</span>
                    <p className="text-zinc-900 dark:text-white font-extrabold">{formatCurrency(trip.budget)}</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase tracking-wider block font-semibold">Tabungan</span>
                    <p className="text-amber-500 font-extrabold">{formatCurrency(trip.savings || 0)}</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-400 uppercase tracking-wider block font-semibold">
                      {trip.status === "Active" || trip.status === "Completed" ? "Dana Tersisa" : "Kekurangan"}
                    </span>
                    <p className={`font-extrabold ${trip.status === "Active" || trip.status === "Completed" ? "text-emerald-500" : "text-red-500"}`}>
                      {trip.status === "Active" || trip.status === "Completed" ? formatCurrency(remainingSpent) : formatCurrency(remainingToSave)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Bar (Tabungan vs Target Budget) */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-400">Progress Tabungan</span>
                  <span className="text-zinc-700 dark:text-zinc-300 font-bold">
                    {progress.toFixed(0)}% terisi
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden border border-zinc-200/20">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progress, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${progress >= 100 ? "bg-emerald-500" : "bg-gradient-to-r from-amber-500 to-amber-400"}`}
                  />
                </div>
              </div>

              {/* ACTION BUTTONS BASED ON PHASE */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-850 mt-4">
                
                {/* 1. SAVING PHASE ACTIONS */}
                {trip.status === "Saving" && (
                  <>
                    <button
                      onClick={() => {
                        setShowSavingModal(trip.id)
                        setSavingAmount("")
                        setSavingSourceAccount(accounts[0]?.id || "")
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      <Coins className="w-4 h-4" />
                      Tabung Uang (Simpan Kas)
                    </button>
                    
                    <button
                      onClick={() => handleTriggerAIBudget(trip)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-violet-500" />
                      ✨ Rencana Anggaran AI
                    </button>
                  </>
                )}

                {/* 2. READY PHASE ACTIONS */}
                {trip.status === "Ready" && (
                  <>
                    <button
                      onClick={() => setTripStatus(trip.id, "Active")}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mulai Perjalanan (Aktifkan)
                    </button>
                    <button
                      onClick={() => handleTriggerAIBudget(trip)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all"
                    >
                      <Sparkles className="w-4 h-4 text-violet-500" />
                      ✨ Rencana Anggaran AI
                    </button>
                  </>
                )}

                {/* 3. ACTIVE PHASE ACTIONS */}
                {trip.status === "Active" && (
                  <>
                    <button
                      onClick={() => {
                        setShowExpenseModal(trip.id)
                        setExpenseAmount("")
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Pengeluaran Trip
                    </button>
                    <button
                      onClick={() => setTripStatus(trip.id, "Completed")}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 dark:bg-zinc-700 dark:hover:bg-zinc-650 text-white text-xs font-bold transition-colors"
                    >
                      Selesaikan Perjalanan
                    </button>
                  </>
                )}

                {/* 4. COMPLETED PHASE VIEW */}
                {trip.status === "Completed" && (
                  <div className="flex-1 text-center py-2 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                    Perjalanan Telah Selesai &amp; Diarsipkan
                  </div>
                )}

              </div>
            </div>
          )
        })}

        {trips.length === 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 shadow-sm text-center">
            <Plane className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
            <p className="text-sm font-bold text-zinc-550 dark:text-zinc-400">Belum ada perjalanan</p>
            <p className="text-[10px] text-zinc-400 mt-1">Mulai rencanakan perjalanan pertama Anda sekarang.</p>
          </div>
        )}
      </motion.div>

      {/* ADD TRIP MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            key="add-trip-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Buat Rencana Perjalanan Baru
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-655 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Nama Rencana Trip
                  </label>
                  <input
                    type="text"
                    value={newTrip.name}
                    onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                    placeholder="Contoh: Liburan Bali 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Kota Destinasi
                  </label>
                  <input
                    type="text"
                    value={newTrip.destination}
                    onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                    placeholder="Contoh: Denpasar, Bali"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Target Budget Rencana
                  </label>
                  <input
                    type="number"
                    value={newTrip.budget}
                    onChange={(e) => setNewTrip({ ...newTrip, budget: e.target.value })}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white placeholder-zinc-450 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      value={newTrip.startDate}
                      onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      value={newTrip.endDate}
                      onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddTrip}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors shadow-md"
                >
                  Simpan Rencana
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DEPOSIT SAVING MODAL */}
      <AnimatePresence>
        {showSavingModal && (
          <motion.div
            key="add-saving-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowSavingModal(null)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Coins className="w-5 h-5 text-amber-500" />
                  Alokasikan Dana Tabungan
                </h3>
                <button
                  onClick={() => setShowSavingModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-405 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-405 dark:text-zinc-500 mb-1.5">
                    Pilih Dompet / Akun Sumber Kas
                  </label>
                  <select
                    value={savingSourceAccount}
                    onChange={(e) => setSavingSourceAccount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} - {formatCurrency(acc.balance)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-405 dark:text-zinc-500 mb-1.5">
                    Nominal Setoran Tabungan
                  </label>
                  <input
                    type="number"
                    value={savingAmount}
                    onChange={(e) => setSavingAmount(e.target.value)}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowSavingModal(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddSaving(showSavingModal)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors shadow-md"
                >
                  Setor Tabungan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD EXPENSE MODAL */}
      <AnimatePresence>
        {showExpenseModal && (
          <motion.div
            key="add-expense-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => { setShowExpenseModal(null); setExpenseAmount("") }}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Catat Pengeluaran Perjalanan
                </h3>
                <button
                  onClick={() => { setShowExpenseModal(null); setExpenseAmount("") }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-350 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                  Nominal Pengeluaran
                </label>
                <input
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Rp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => { setShowExpenseModal(null); setExpenseAmount("") }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={() => handleAddExpense(showExpenseModal)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors shadow-md"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI BUDGET BREAKDOWN MODAL */}
      <AnimatePresence>
        {showAIModal && editedAIBreakdown && (
          <motion.div
            key="ai-budget-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowAIModal(null)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Anggaran Rencana Perjalanan
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-violet-500/10 border border-violet-500/20 p-4 rounded-2xl text-[10px] text-zinc-650 dark:text-zinc-300 font-semibold leading-relaxed">
                {editedAIBreakdown.catatanAI}
              </div>

              {/* Breakdown Allocations List */}
              <div className="space-y-4">
                <span className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Revisi Alokasi Manual (Edit):</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-450 uppercase">Akomodasi (Hotel/Villa)</label>
                    <input
                      type="number"
                      value={editedAIBreakdown.breakdown.akomodasi}
                      onChange={(e) => setEditedAIBreakdown({
                        ...editedAIBreakdown,
                        breakdown: { ...editedAIBreakdown.breakdown, akomodasi: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-450 uppercase">Konsumsi & Kuliner</label>
                    <input
                      type="number"
                      value={editedAIBreakdown.breakdown.konsumsi}
                      onChange={(e) => setEditedAIBreakdown({
                        ...editedAIBreakdown,
                        breakdown: { ...editedAIBreakdown.breakdown, konsumsi: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-450 uppercase">Dana Darurat & Souvenir</label>
                    <input
                      type="number"
                      value={editedAIBreakdown.breakdown.darurat}
                      onChange={(e) => setEditedAIBreakdown({
                        ...editedAIBreakdown,
                        breakdown: { ...editedAIBreakdown.breakdown, darurat: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-zinc-450 uppercase">Transportasi Lokal</label>
                    <input
                      type="number"
                      value={editedAIBreakdown.breakdown.transportasi}
                      onChange={(e) => setEditedAIBreakdown({
                        ...editedAIBreakdown,
                        breakdown: { ...editedAIBreakdown.breakdown, transportasi: Number(e.target.value) }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Revision Reason for AI learning feedback */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
                  Mengapa Anda Merevisi Anggaran Ini? (Untuk AI Learning)
                </label>
                <input
                  type="text"
                  placeholder="Misal: Saya akan menginap gratis di rumah saudara..."
                  value={aiRevisionReason}
                  onChange={(e) => setAiRevisionReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-semibold placeholder-zinc-450 focus:outline-none dark:text-white"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  onClick={() => setShowAIModal(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAIFeedback}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-violet-650 hover:bg-violet-600 text-white text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default TravelPage
