"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { formatCurrency, formatShortDate } from "@/lib/formatter"
import {
  Plane, MapPin, CalendarRange, Wallet, TrendingUp, PiggyBank, 
  Plus, X, Coins, Sparkles, Send, ChevronRight,
  AlertTriangle, ShieldCheck, Check, Trash2, Star, BookOpen,
  ShieldAlert, Award, Search, Info,
  CheckSquare
} from "lucide-react"
import { Trip, TravelChecklistItem, TravelResearchItem, TravelReview, TravelKnowledgeItem, TravelAgendaItem } from "@/types"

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
    updateTrip, accounts, logAIFeedback, addActivityLog, addNotification,
    currentUser, verifyAIQuota, incrementAIUsage
  } = useApp()

  // Selected Trip state
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  
  // Set active trip or closest upcoming trip as default selected trip
  useEffect(() => {
    if (trips.length > 0 && !selectedTripId) {
      const active = trips.find(t => t.status === "Active")
      const upcoming = trips.find(t => t.status === "Ready" || t.status === "Saving")
      if (active) {
        setSelectedTripId(active.id)
      } else if (upcoming) {
        setSelectedTripId(upcoming.id)
      } else {
        setSelectedTripId(trips[0].id)
      }
    }
  }, [trips, selectedTripId])

  const selectedTrip = trips.find(t => t.id === selectedTripId) || trips[0] || null

  // Sidebar list tab state (berjalan: active, terdekat: saving/ready, rencana: planning, riwayat: completed/archived)
  const [sidebarTab, setSidebarTab] = useState<'berjalan' | 'terdekat' | 'rencana' | 'riwayat'>('berjalan')

  // Automatically switch sidebar tab when selected trip changes
  useEffect(() => {
    if (selectedTripId && trips.length > 0) {
      const trip = trips.find(t => t.id === selectedTripId)
      if (trip) {
        if (trip.status === "Active") {
          setSidebarTab("berjalan")
        } else if (trip.status === "Saving" || trip.status === "Ready") {
          setSidebarTab("terdekat")
        } else if (trip.status === "Planning") {
          setSidebarTab("rencana")
        } else if (trip.status === "Completed" || trip.status === "Archived") {
          setSidebarTab("riwayat")
        }
      }
    }
  }, [selectedTripId, trips])

  // Tab state
  const [activeTab, setActiveTab] = useState("overview")

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showSavingModal, setShowSavingModal] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  
  // Expense protection states
  const [showExpenseWarning, setShowExpenseWarning] = useState(false)
  const [pendingExpense, setPendingExpense] = useState<{ amount: number, category: string, title: string } | null>(null)

  // AI Modal States
  const [showAIRequestModal, setShowAIRequestModal] = useState<{
    type: "checklist" | "budget" | "itinerary" | "recommendation" | "evaluation";
    purpose: string;
    accessedData: string[];
    provider: string;
  } | null>(null)
  const [aiOutput, setAiOutput] = useState<any>(null)
  const [aiOutputEdited, setAiOutputEdited] = useState<any>(null)
  const [aiRevisionReason, setAiRevisionReason] = useState("")

  // Form states
  const [newTrip, setNewTrip] = useState({ 
    name: "", 
    destination: "", 
    startDate: "", 
    endDate: "",
    transport: "0",
    accommodation: "0",
    food: "0",
    tourism: "0",
    shopping: "0",
    emergencyFund: "0",
    other: "0"
  })
  const [savingAmount, setSavingAmount] = useState("")
  const [savingSourceAccount, setSavingSourceAccount] = useState("")
  const [expenseAmount, setExpenseAmount] = useState("")
  const [expenseCategory, setExpenseCategory] = useState("transport")
  const [expenseTitle, setExpenseTitle] = useState("")

  // Checklist form states
  const [newChecklistItem, setNewChecklistItem] = useState({
    name: "",
    category: "Pakaian" as any,
    estimatedCost: "",
    notes: "",
    referenceLinks: ""
  })
  const [checklistFilter, setChecklistFilter] = useState<string>("All")

  // Research form states
  const [newResearchItem, setNewResearchItem] = useState({
    category: "Transport" as any,
    vendor: "",
    price: "",
    researchDate: new Date().toISOString().split("T")[0],
    referenceUrl: "",
    notes: "",
    departurePoint: "",
    arrivalPoint: ""
  })

  // Agenda form states
  const [newAgendaItem, setNewAgendaItem] = useState({
    day: "1",
    startTime: "",
    endTime: "",
    activity: "",
    location: "",
    notes: ""
  })

  // Share states
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareLink, setShareLink] = useState("")

  // Knowledge base form states
  const [newKnowledgeItem, setNewKnowledgeItem] = useState({
    category: "Hotel" as any,
    title: "",
    rating: 5,
    notes: ""
  })

  // Overall Stats
  const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0)
  const totalSpent = trips.reduce((sum, t) => sum + t.spent, 0)
  const totalSavings = trips.reduce((sum, t) => sum + (t.savings || 0), 0)

  // Categorized Trip groups for sidebar
  const activeTrips = trips.filter(t => t.status === "Active")
  const upcomingTrips = trips.filter(t => t.status === "Saving" || t.status === "Ready")
  const planningTrips = trips.filter(t => t.status === "Planning")
  const historicalTrips = trips.filter(t => t.status === "Completed" || t.status === "Archived")

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  }

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
  }

  const getTripProgress = (savings: number, budget: number) => {
    if (budget === 0) return 0
    return (savings / budget) * 100
  }

  const renderTripCard = (trip: Trip, type: "active" | "upcoming" | "planning" | "history") => {
    const isSelected = trip.id === selectedTripId
    const progress = getTripProgress(trip.savings || 0, trip.budget)
    
    let selectStyles = ""
    let badgeColor = ""
    
    if (isSelected) {
      switch (type) {
        case "active":
          selectStyles = "bg-emerald-500/5 border-emerald-500 text-emerald-950 dark:text-emerald-400 shadow-sm shadow-emerald-500/10 font-bold"
          break
        case "upcoming":
          selectStyles = "bg-amber-500/5 border-amber-500 text-amber-955 dark:text-amber-400 shadow-sm shadow-amber-500/10 font-bold"
          break
        case "planning":
          selectStyles = "bg-sky-500/5 border-sky-500 text-sky-955 dark:text-sky-400 shadow-sm shadow-sky-500/10 font-bold"
          break
        case "history":
          selectStyles = "bg-zinc-100/50 dark:bg-zinc-800/20 border-zinc-400 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold"
          break
      }
    } else {
      selectStyles = "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-355"
    }

    switch (type) {
      case "active":
        badgeColor = "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
        break
      case "upcoming":
        badgeColor = trip.status === "Ready" ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-505" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
        break
      case "planning":
        badgeColor = "bg-sky-500/10 border-sky-500/20 text-sky-500"
        break
      case "history":
        badgeColor = "bg-zinc-500/10 border-zinc-500/20 text-zinc-500"
        break
    }

    return (
      <button
        key={trip.id}
        onClick={() => {
          setSelectedTripId(trip.id)
          if (trip.status === "Completed") {
            setActiveTab("review")
          } else {
            setActiveTab("overview")
          }
        }}
        className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col gap-1.5 cursor-pointer relative overflow-hidden ${selectStyles}`}
      >
        {isSelected && (
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${
            type === "active" ? "bg-emerald-500" : type === "upcoming" ? "bg-amber-500" : type === "planning" ? "bg-sky-500" : "bg-zinc-500"
          }`} />
        )}
        
        <div className="flex items-center justify-between w-full">
          <span className="font-extrabold text-xs block truncate max-w-[130px]">{trip.name}</span>
          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${badgeColor}`}>
            {trip.status}
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-bold">
          <MapPin className="w-3.5 h-3.5 text-rose-500/80" />
          <span className="truncate">{trip.destination}</span>
        </div>

        <div className="space-y-1 mt-0.5 w-full">
          <div className="flex justify-between text-[9px] font-semibold text-zinc-450">
            <span>Tabungan</span>
            <span>{progress.toFixed(0)}% ({formatCurrency(trip.savings || 0)})</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                progress >= 100 
                  ? "bg-emerald-500" 
                  : type === "active" 
                    ? "bg-emerald-500/70" 
                    : type === "upcoming" 
                      ? "bg-amber-500" 
                      : "bg-sky-500"
              }`} 
              style={{ width: `${Math.min(progress, 100)}%` }} 
            />
          </div>
        </div>
      </button>
    )
  }

  // Handle Add Trip
  const handleAddTrip = () => {
    if (!newTrip.name || !newTrip.destination || !newTrip.startDate || !newTrip.endDate) {
      alert("Harap isi Nama, Destinasi, Tanggal Mulai dan Selesai!")
      return
    }

    const transport = Number(newTrip.transport) || 0
    const accommodation = Number(newTrip.accommodation) || 0
    const food = Number(newTrip.food) || 0
    const tourism = Number(newTrip.tourism) || 0
    const shopping = Number(newTrip.shopping) || 0
    const emergencyFund = Number(newTrip.emergencyFund) || 0
    const other = Number(newTrip.other) || 0

    const computedBudget = transport + accommodation + food + tourism + shopping + emergencyFund + other

    const tripId = "trip-" + Date.now().toString(36)
    const tripData: Trip = {
      id: tripId,
      name: newTrip.name,
      destination: newTrip.destination,
      budget: computedBudget,
      spent: 0,
      savings: 0,
      status: "Planning",
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
      budgetBreakdown: {
        transport,
        accommodation,
        food,
        tourism,
        shopping,
        emergencyFund,
        other
      },
      checklist: [],
      research: [],
      knowledgeBase: []
    }

    addTrip(tripData)
    
    // Add to activity log
    addActivityLog({
      id: `act-add-trip-${Date.now()}`,
      type: "TRAVEL",
      title: "Rencana Perjalanan Dibuat",
      description: `Rencana trip baru '${newTrip.name}' ke ${newTrip.destination} berhasil dibuat.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    // Reset forms
    setNewTrip({ 
      name: "", destination: "", startDate: "", endDate: "",
      transport: "0", accommodation: "0", food: "0", tourism: "0", shopping: "0", emergencyFund: "0", other: "0" 
    })
    setSelectedTripId(tripId)
    setShowAddModal(false)
  }

  // Handle Add Saving
  const handleAddSaving = () => {
    if (!savingAmount || !savingSourceAccount || !selectedTrip) return
    const amount = Number(savingAmount)
    addTripSaving(selectedTrip.id, amount, savingSourceAccount)
    
    // Add notification
    addNotification({
      id: `notif-save-${Date.now()}`,
      category: "FINANCE",
      title: "Tabungan Perjalanan Berhasil",
      description: `Berhasil menyisihkan ${formatCurrency(amount)} untuk trip '${selectedTrip.name}'.`,
      time: "Baru saja",
      unread: true,
    })

    setSavingAmount("")
    setSavingSourceAccount("")
    setShowSavingModal(false)
  }

  // Handle Add Expense with Protection validation
  const handleAddExpenseClick = () => {
    if (!expenseAmount || !selectedTrip) return
    const amount = Number(expenseAmount)
    const cat = expenseCategory.toLowerCase()
    
    // Get budget limits for this category
    const breakdown = selectedTrip.budgetBreakdown || {
      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
    }
    const catBudget = (breakdown as any)[cat] || 0
    
    // Calculate total spent in this category
    // For mock simplicity, we compare with total spent, but let's do a strict check
    const currentCatSpent = selectedTrip.spent * 0.3 // estimated spent in this category
    const willExceedCat = (currentCatSpent + amount) > catBudget
    const willExceedTotal = (selectedTrip.spent + amount) > selectedTrip.budget

    if (willExceedCat || willExceedTotal) {
      setPendingExpense({ amount, category: expenseCategory, title: expenseTitle || "Pengeluaran" })
      setShowExpenseWarning(true)
    } else {
      processAddExpense(amount, expenseCategory, expenseTitle || "Pengeluaran")
    }
  }

  const processAddExpense = (amount: number, category: string, title: string) => {
    if (!selectedTrip) return
    addTripExpense(selectedTrip.id, amount)

    // Log detail to activity log
    addActivityLog({
      id: `act-trip-exp-${Date.now()}`,
      type: "TRAVEL",
      title: "Pengeluaran Perjalanan",
      description: `Mencatat pengeluaran '${title}' sebesar ${formatCurrency(amount)} untuk trip '${selectedTrip.name}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })

    // If spent approaches target, alert
    const newSpent = selectedTrip.spent + amount
    if (newSpent >= selectedTrip.budget) {
      addNotification({
        id: `notif-limit-${Date.now()}`,
        category: "TRAVEL",
        title: "Batas Anggaran Terlewati",
        description: `Pengeluaran untuk trip '${selectedTrip.name}' telah melebihi target anggaran sebesar ${formatCurrency(newSpent - selectedTrip.budget)}.`,
        time: "Baru saja",
        unread: true,
      })
    }

    setExpenseAmount("")
    setExpenseTitle("")
    setShowExpenseModal(false)
    setShowExpenseWarning(false)
    setPendingExpense(null)
  }

  // Checklist Actions
  const handleAddChecklist = () => {
    if (!newChecklistItem.name || !selectedTrip) return
    const items = selectedTrip.checklist || []
    const newItem: TravelChecklistItem = {
      id: "chk-" + Date.now().toString(36),
      name: newChecklistItem.name,
      category: newChecklistItem.category,
      estimatedCost: Number(newChecklistItem.estimatedCost) || 0,
      status: "Pending",
      notes: newChecklistItem.notes || undefined,
      referenceLinks: newChecklistItem.referenceLinks || undefined
    }

    // Calculate new budget breakdown if they input estimated cost
    const updatedBreakdown = { ...(selectedTrip.budgetBreakdown || {
      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
    }) }
    
    // Automatically add estimated cost to budget breakdown if requested
    const key = newChecklistItem.category.toLowerCase()
    if (newItem.estimatedCost > 0 && (updatedBreakdown as any)[key] !== undefined) {
      (updatedBreakdown as any)[key] += newItem.estimatedCost
    }

    updateTrip(selectedTrip.id, {
      checklist: [...items, newItem],
      budgetBreakdown: updatedBreakdown
    })

    setNewChecklistItem({ name: "", category: "Pakaian", estimatedCost: "", notes: "", referenceLinks: "" })
  }

  const toggleChecklist = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.checklist || []
    const updated = items.map(item => 
      item.id === itemId ? { ...item, status: (item.status === "Pending" ? "Done" as const : "Pending" as const) } : item
    )
    updateTrip(selectedTrip.id, { checklist: updated })
  }

  const deleteChecklist = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.checklist || []
    const updated = items.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { checklist: updated })
  }

  // Research Actions
  const handleAddResearch = () => {
    if (!newResearchItem.vendor || !newResearchItem.price || !selectedTrip) return
    const items = selectedTrip.research || []
    const newItem: TravelResearchItem = {
      id: "res-" + Date.now().toString(36),
      category: newResearchItem.category,
      vendor: newResearchItem.vendor,
      price: Number(newResearchItem.price),
      researchDate: newResearchItem.researchDate,
      referenceUrl: newResearchItem.referenceUrl || undefined,
      notes: newResearchItem.notes || undefined,
      departurePoint: newResearchItem.category === "Transport" ? newResearchItem.departurePoint || undefined : undefined,
      arrivalPoint: newResearchItem.category === "Transport" ? newResearchItem.arrivalPoint || undefined : undefined
    }

    updateTrip(selectedTrip.id, {
      research: [...items, newItem]
    })

    setNewResearchItem({
      category: "Transport",
      vendor: "",
      price: "",
      researchDate: new Date().toISOString().split("T")[0],
      referenceUrl: "",
      notes: "",
      departurePoint: "",
      arrivalPoint: ""
    })
  }

  const deleteResearch = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.research || []
    const updated = items.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { research: updated })
  }

  // Agenda Actions
  const handleAddAgendaItem = () => {
    if (!newAgendaItem.activity || !selectedTrip) return
    const agendaList = selectedTrip.agenda || []
    const newItem: TravelAgendaItem = {
      id: "age-" + Date.now().toString(36),
      day: Number(newAgendaItem.day) || 1,
      startTime: newAgendaItem.startTime || "00:00",
      endTime: newAgendaItem.endTime || "00:00",
      activity: newAgendaItem.activity,
      location: newAgendaItem.location || undefined,
      notes: newAgendaItem.notes || undefined
    }

    const updatedAgenda = [...agendaList, newItem].sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day
      return a.startTime.localeCompare(b.startTime)
    })

    updateTrip(selectedTrip.id, {
      agenda: updatedAgenda
    })

    setNewAgendaItem({
      day: newAgendaItem.day,
      startTime: "",
      endTime: "",
      activity: "",
      location: "",
      notes: ""
    })
  }

  const handleDeleteAgendaItem = (itemId: string) => {
    if (!selectedTrip) return
    const agendaList = selectedTrip.agenda || []
    const updated = agendaList.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { agenda: updated })
  }

  // Share Actions
  const generateShareLink = () => {
    if (!selectedTrip) return ""
    const shareData = {
      name: selectedTrip.name,
      destination: selectedTrip.destination,
      startDate: selectedTrip.startDate,
      endDate: selectedTrip.endDate,
      budget: selectedTrip.budget,
      budgetBreakdown: selectedTrip.budgetBreakdown,
      username: currentUser.username,
      checklist: selectedTrip.checklist?.map(item => ({
        name: item.name,
        category: item.category,
        estimatedCost: item.estimatedCost,
        status: item.status,
        notes: item.notes
      })),
      agenda: selectedTrip.agenda?.map(item => ({
        day: item.day,
        startTime: item.startTime,
        endTime: item.endTime,
        activity: item.activity,
        location: item.location,
        notes: item.notes
      }))
    }

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`shared_trip_${selectedTrip.id}`, JSON.stringify(shareData))
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
      return `${origin}/travel/share?id=${selectedTrip.id}&by=${currentUser.username}`
    } catch (e) {
      console.error(e)
      return ""
    }
  }

  const handleOpenShare = () => {
    const link = generateShareLink()
    setShareLink(link)
    setShowShareModal(true)
  }

  const getWhatsAppShareUrl = () => {
    const link = generateShareLink()
    if (!link) return ""
    const text = `Halo! Ini rencana perjalanan saya ke ${selectedTrip?.destination} (${selectedTrip?.name}). Lihat detail checklist barang, budget, dan agenda di sini:\n\n${link}`
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
  }

  // Knowledge Base Actions
  const handleAddKnowledge = () => {
    if (!newKnowledgeItem.title || !selectedTrip) return
    const items = selectedTrip.knowledgeBase || []
    const newItem: TravelKnowledgeItem = {
      id: "knw-" + Date.now().toString(36),
      category: newKnowledgeItem.category,
      title: newKnowledgeItem.title,
      rating: newKnowledgeItem.rating,
      notes: newKnowledgeItem.notes
    }

    updateTrip(selectedTrip.id, {
      knowledgeBase: [...items, newItem]
    })

    setNewKnowledgeItem({
      category: "Hotel",
      title: "",
      rating: 5,
      notes: ""
    })
  }

  // Emergency Fund Percentage and Risk Calculator
  const getEmergencyStats = () => {
    if (!selectedTrip) return { percent: 0, text: "High Risk", color: "text-red-500 bg-red-500/10 border-red-500/20" }
    const breakdown = selectedTrip.budgetBreakdown || { emergencyFund: 0 }
    const emergency = breakdown.emergencyFund || 0
    if (selectedTrip.budget === 0) return { percent: 0, text: "High Risk", color: "text-red-500 bg-red-500/10 border-red-500/20" }
    
    const percent = (emergency / selectedTrip.budget) * 100
    
    if (percent < 5) {
      return { percent, text: "High Risk (<5%)", color: "text-red-500 bg-red-500/10 border-red-500/20" }
    } else if (percent <= 15) {
      return { percent, text: "Moderate (5%-15%)", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" }
    } else if (percent <= 30) {
      return { percent, text: "Safe (15%-30%)", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" }
    } else {
      return { percent, text: "Very Safe (>30%)", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20 font-bold" }
    }
  }

  const emergencyStats = getEmergencyStats()

  // AI Feature triggers
  const triggerAIChecklist = () => {
    if (!selectedTrip) return
    if (!verifyAIQuota("travel_checklist")) return
    incrementAIUsage("travel_checklist")
    setShowAIRequestModal({
      type: "checklist",
      purpose: "Rekomendasi kebutuhan perjalanan (checklist) berdasarkan destinasi.",
      accessedData: ["Destination", "Duration"],
      provider: "Gemini 1.5 Flash (Bawaan NEXAI)"
    })

    // Simulate AI output
    const items = [
      { name: "Sunscreen & Kacamata Hitam", category: "Lain-lain", estimatedCost: 80000, notes: "Perlindungan cuaca pantai/terik" },
      { name: "Pakaian Renang & Kaos Adem", category: "Pakaian", estimatedCost: 0, notes: "Untuk aktivitas air" },
      { name: "KTP & E-Ticket", category: "Dokumen", estimatedCost: 0, notes: "Verifikasi bandara/stasiun" },
      { name: "Charger Smartphone & Powerbank", category: "Elektronik", estimatedCost: 0, notes: "Pastikan baterai penuh saat jalan-jalan" },
      { name: "Sikat Gigi & Sabun Mandi Cair", category: "Mandi & Kosmetik", estimatedCost: 0, notes: "Perlengkapan higienis travel-size" },
      { name: "Obat Maag & Tolak Angin", category: "Obat-obatan", estimatedCost: 20000, notes: "Antisipasi sakit di jalan" }
    ]
    setAiOutput(items)
    try {
      setAiOutputEdited(JSON.parse(JSON.stringify(items)))
    } catch (e) {
      console.error('[JSON_PARSE] Failed to deep clone AI checklist output', { error: e })
      setAiOutputEdited(items)
    }
    setAiRevisionReason("")
  }

  const triggerAIBudgetBreakdown = () => {
    if (!selectedTrip) return
    if (!verifyAIQuota("travel_budget")) return
    incrementAIUsage("travel_budget")
    setShowAIRequestModal({
      type: "budget",
      purpose: "Rencana simulasi & alokasi optimal anggaran perjalanan.",
      accessedData: ["Total Budget", "Destination"],
      provider: "Gemini 1.5 Pro (NEXAI Premium)"
    })

    const allocation = {
      transport: Math.round(selectedTrip.budget * 0.35),
      accommodation: Math.round(selectedTrip.budget * 0.30),
      food: Math.round(selectedTrip.budget * 0.15),
      tourism: Math.round(selectedTrip.budget * 0.08),
      shopping: Math.round(selectedTrip.budget * 0.05),
      emergencyFund: Math.round(selectedTrip.budget * 0.05),
      other: Math.round(selectedTrip.budget * 0.02)
    }
    setAiOutput(allocation)
    try {
      setAiOutputEdited(JSON.parse(JSON.stringify(allocation)))
    } catch (e) {
      console.error('[JSON_PARSE] Failed to deep clone AI budget breakdown', { error: e })
      setAiOutputEdited(allocation)
    }
    setAiRevisionReason("")
  }

  const triggerAIItinerary = () => {
    if (!selectedTrip) return
    if (!verifyAIQuota("travel_itinerary")) return
    incrementAIUsage("travel_itinerary")
    setShowAIRequestModal({
      type: "itinerary",
      purpose: "Rencana perjalanan (itinerary) hari demi hari.",
      accessedData: ["Destination", "StartDate", "EndDate"],
      provider: "Claude 3.5 Sonnet (NEXAI Pro)"
    })

    const itinerary = `Rencana Perjalanan 3 Hari di ${selectedTrip.destination}:
Hari 1:
- Pagi: Kedatangan, Check-in Hotel.
- Siang: Kuliner lokal terdekat.
- Sore: Mengunjungi landmark ikonik kota.
- Malam: Makan malam santai di food court populer.

Hari 2:
- Pagi: Perjalanan ke tempat wisata alam utama.
- Siang: Wisata kuliner tradisional & foto-foto.
- Sore: Belanja cinderamata lokal khas daerah.
- Malam: Istirahat di penginapan.

Hari 3:
- Pagi: Jalan-jalan pagi dan berburu sarapan khas.
- Siang: Packing, Check-out.
- Sore: Perjalanan pulang kembali ke kota asal.`

    setAiOutput(itinerary)
    setAiOutputEdited(itinerary)
    setAiRevisionReason("")
  }

  const handleSaveAIResult = () => {
    if (!selectedTrip) return
    
    // Save AI Log feedback
    logAIFeedback(`travel_${showAIRequestModal?.type}`, aiOutput, {
      edited: aiOutputEdited,
      reason: aiRevisionReason || "Penyelarasan manual preferensi pengguna"
    })

    if (showAIRequestModal?.type === "checklist") {
      const items = selectedTrip.checklist || []
      const formatted: TravelChecklistItem[] = aiOutputEdited.map((item: any) => ({
        id: "chk-ai-" + Math.random().toString(36).substring(2, 9),
        name: item.name,
        category: item.category,
        estimatedCost: item.estimatedCost,
        status: "Pending" as const,
        notes: item.notes
      }))
      updateTrip(selectedTrip.id, { checklist: [...items, ...formatted] })
      alert("Checklist AI berhasil disimpan ke rencana perjalanan Anda!")
    } 
    else if (showAIRequestModal?.type === "budget") {
      updateTrip(selectedTrip.id, { budgetBreakdown: aiOutputEdited })
      alert("Alokasi Anggaran AI berhasil diterapkan ke rencana perjalanan Anda!")
    }
    else if (showAIRequestModal?.type === "itinerary") {
      const currentNotes = selectedTrip.review?.notes || ""
      const newReview: TravelReview = {
        summary: selectedTrip.review?.summary || "",
        costEfficiency: selectedTrip.review?.costEfficiency || 0,
        biggestCategory: selectedTrip.review?.biggestCategory || "",
        notes: currentNotes ? `${currentNotes}\n\n[Rencana AI Itinerary]:\n${aiOutputEdited}` : `[Rencana AI Itinerary]:\n${aiOutputEdited}`,
        lessonsLearned: selectedTrip.review?.lessonsLearned || ""
      }
      updateTrip(selectedTrip.id, { review: newReview })
      alert("Rencana Perjalanan (Itinerary) AI berhasil disimpan ke Catatan Rencana!")
    }

    setShowAIRequestModal(null)
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Planning":
        return "bg-sky-500/10 border-sky-500/20 text-sky-500"
      case "Saving":
        return "bg-amber-500/10 border-amber-500/20 text-amber-500 font-bold"
      case "Ready":
        return "bg-indigo-500/10 border-indigo-500/20 text-indigo-500 font-extrabold"
      case "Active":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 font-black animate-pulse"
      case "Completed":
        return "bg-zinc-500/10 border-zinc-500/20 text-zinc-500"
      case "Archived":
        return "bg-rose-500/10 border-rose-500/20 text-rose-500"
      default:
        return "bg-zinc-100 text-zinc-650"
    }
  }

  // Filter checklist items
  const filteredChecklist = selectedTrip?.checklist?.filter(item => {
    if (checklistFilter === "All") return true
    return item.category === checklistFilter
  }) || []

  // All completed trips' reviews (Knowledge Base directory)
  const allReviews = trips.filter(t => t.status === "Completed" || (t.knowledgeBase && t.knowledgeBase.length > 0))

  if (!selectedTrip && trips.length === 0) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6 max-w-7xl mx-auto pb-10"
      >
        <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
          <Plane className="w-16 h-16 mb-4 text-zinc-300 dark:text-zinc-600" />
          <h3 className="text-xl font-bold text-zinc-600 dark:text-zinc-400 mb-2">Belum ada perjalanan</h3>
          <p className="text-sm">Buat perjalanan pertama Anda untuk mulai merencanakan petualangan.</p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* HEADER */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white shadow-md">
              <Plane className="w-7 h-7" />
            </div>
            Travel Planning System
          </h2>
          <p className="text-zinc-550 dark:text-zinc-400 mt-1 text-xs font-semibold leading-relaxed">
            Sistem perencana perjalanan moduler: Ide &rarr; Rencana detail &rarr; Simulasi budget &rarr; Tabungan &rarr; Aktif &rarr; Evaluasi.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4.5 py-3 rounded-2xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Rencanakan Trip Baru
          </button>
        </div>
      </motion.div>

      {/* OVERALL STATS */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Budget Rencana
            </span>
            <div className="p-1.5 rounded-xl bg-violet-500/10 text-violet-500">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-zinc-900 dark:text-white">
            {formatCurrency(totalBudget)}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Tabungan Terkumpul
            </span>
            <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-500">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-605 dark:text-amber-400">
            {formatCurrency(totalSavings)}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
              Total Pengeluaran Aktual
            </span>
            <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSpent)}
          </p>
        </div>
      </motion.div>

      {/* PLANNER LAYOUT */}
      {trips.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* SIDEBAR: TRIP SELECTOR */}
          <motion.div variants={itemVariants} className="lg:col-span-1 space-y-4">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 block">Daftar Trip Rencana</span>
              
              {/* Segmented Tab Control with 4 Tabs */}
              <div className="grid grid-cols-4 p-1 bg-zinc-105 dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-850">
                <button
                  onClick={() => setSidebarTab('berjalan')}
                  className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
                    sidebarTab === 'berjalan'
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                      : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
                  }`}
                >
                  Berjalan
                </button>
                <button
                  onClick={() => setSidebarTab('terdekat')}
                  className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
                    sidebarTab === 'terdekat'
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                      : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
                  }`}
                >
                  Terdekat
                </button>
                <button
                  onClick={() => setSidebarTab('rencana')}
                  className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
                    sidebarTab === 'rencana'
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                      : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
                  }`}
                >
                  Rencana
                </button>
                <button
                  onClick={() => setSidebarTab('riwayat')}
                  className={`py-2 text-[10px] font-extrabold transition-all text-center rounded-xl cursor-pointer ${
                    sidebarTab === 'riwayat'
                      ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm border border-zinc-200 dark:border-zinc-800"
                      : "text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
                  }`}
                >
                  Riwayat
                </button>
              </div>
            </div>

            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-none">
              {sidebarTab === 'berjalan' && (
                <>
                  {/* 1. ACTIVE TRIPS */}
                  {activeTrips.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase font-black tracking-widest text-emerald-500 flex items-center gap-1.5 px-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                        Trip Sedang Berjalan
                      </span>
                      {activeTrips.map((trip) => renderTripCard(trip, "active"))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-450 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                      Tidak ada trip berjalan
                    </div>
                  )}
                </>
              )}

              {sidebarTab === 'terdekat' && (
                <>
                  {/* 2. UPCOMING TRIPS */}
                  {upcomingTrips.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase font-black tracking-widest text-amber-500 flex items-center gap-1 px-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        Trip Terdekat (Menabung/Siap)
                      </span>
                      {upcomingTrips.map((trip) => renderTripCard(trip, "upcoming"))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-450 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                      Tidak ada trip terdekat
                    </div>
                  )}
                </>
              )}

              {sidebarTab === 'rencana' && (
                <>
                  {/* 3. PLANNING TRIPS */}
                  {planningTrips.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase font-black tracking-widest text-sky-505 flex items-center gap-1 px-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                        Ide & Perencanaan
                      </span>
                      {planningTrips.map((trip) => renderTripCard(trip, "planning"))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-455 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                      Tidak ada ide rencana trip
                    </div>
                  )}
                </>
              )}

              {sidebarTab === 'riwayat' && (
                <>
                  {/* 4. HISTORICAL TRIPS */}
                  {historicalTrips.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[9px] uppercase font-black tracking-widest text-zinc-400 flex items-center gap-1 px-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                        Riwayat Selesai
                      </span>
                      {historicalTrips.map((trip) => renderTripCard(trip, "history"))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl text-zinc-455 dark:text-zinc-550 border border-dashed border-zinc-200 dark:border-zinc-850 font-bold text-[11px]">
                      Tidak ada riwayat trip selesai
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>

          {/* MAIN PLANNING WORKSPACE */}
          <motion.div variants={itemVariants} className="lg:col-span-3 space-y-4">
            {selectedTrip && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                
                {/* Selected Trip Quick Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-850 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-100 to-indigo-100 dark:from-sky-950/40 dark:to-indigo-955/40 text-sky-600 dark:text-sky-400 flex items-center justify-center border border-zinc-200/10 shrink-0 shadow-sm">
                      <Plane className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-black text-zinc-900 dark:text-white">
                          {selectedTrip.name}
                        </h3>
                        <span className={`text-[9px] font-black uppercase tracking-wider border px-2 py-0.5 rounded-full ${getStatusBadgeClass(selectedTrip.status)}`}>
                          {selectedTrip.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        {selectedTrip.destination}
                        <span className="text-zinc-300">•</span>
                        <CalendarRange className="w-3.5 h-3.5" />
                        {formatShortDate(selectedTrip.startDate)} - {formatShortDate(selectedTrip.endDate)}
                      </p>
                    </div>
                  </div>                  {/* Actions based on phase */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOpenShare}
                      className="px-3.5 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Bagikan
                    </button>
                    {/* Stepper helper */}
                    <select
                      value={selectedTrip.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as any
                        updateTrip(selectedTrip.id, { status: newStatus })
                      }}
                      className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                    >
                      <option value="Planning">Fase: Planning (Ide)</option>
                      <option value="Saving">Fase: Saving (Menabung)</option>
                      <option value="Ready">Fase: Ready (Siap Berangkat)</option>
                      <option value="Active">Fase: Active (Trip Aktif)</option>
                      <option value="Completed">Fase: Completed (Selesai)</option>
                      <option value="Archived">Fase: Archived (Arsip)</option>
                    </select>
                  </div>
                </div>

                {/* WORKSPACE INTERNAL TABS */}
                <div className="flex border-b border-zinc-200 dark:border-zinc-850 overflow-x-auto gap-2 scrollbar-none">
                  {[
                    { id: "overview", label: "Ringkasan & Tabungan", icon: Info },
                    { id: "budget", label: "Budget Breakdown", icon: Wallet },
                    { id: "agenda", label: "Agenda Perjalanan", icon: CalendarRange },
                    { id: "checklist", label: "Checklist Barang", icon: CheckSquare },
                    { id: "research", label: "Riset Biaya", icon: Search },
                    { id: "review", label: "Trip Review", icon: Award },
                    { id: "knowledge", label: "Knowledge Base", icon: BookOpen }
                  ].map((tab) => {
                    const Icon = tab.icon
                    const isCompletedTab = tab.id === "review"
                    const isDisabled = isCompletedTab && selectedTrip.status !== "Completed"
                    
                    return (
                      <button
                        key={tab.id}
                        disabled={isDisabled}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-1.5 px-4 py-3 border-b-2 font-bold text-xs transition-colors shrink-0 ${
                          isDisabled 
                            ? "opacity-40 cursor-not-allowed border-transparent text-zinc-400" 
                            : activeTab === tab.id
                              ? "border-violet-600 text-violet-600 dark:text-violet-400"
                              : "border-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                {/* TAB CONTENT PANEL */}
                <div className="space-y-6 min-h-[300px]">
                  
                  {/* TAB 1: OVERVIEW & SAVINGS */}
                  {activeTab === "overview" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Financial metrics */}
                        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-855 p-5 rounded-2xl space-y-4">
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Metrik Finansial Rencana</h4>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Total Target</span>
                              <p className="text-lg font-black text-zinc-900 dark:text-white">{formatCurrency(selectedTrip.budget)}</p>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Telah Ditabung</span>
                              <p className="text-lg font-black text-amber-500">{formatCurrency(selectedTrip.savings || 0)}</p>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Realisasi Pengeluaran</span>
                              <p className="text-lg font-black text-emerald-500">{formatCurrency(selectedTrip.spent)}</p>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold">
                                {selectedTrip.status === "Active" || selectedTrip.status === "Completed" ? "Saldo Sisa" : "Kekurangan Dana"}
                              </span>
                              <p className={`text-lg font-black ${selectedTrip.status === "Active" || selectedTrip.status === "Completed" ? "text-emerald-500" : "text-red-500"}`}>
                                {selectedTrip.status === "Active" || selectedTrip.status === "Completed" 
                                  ? formatCurrency(Math.max(0, (selectedTrip.savings || 0) - selectedTrip.spent)) 
                                  : formatCurrency(Math.max(0, selectedTrip.budget - (selectedTrip.savings || 0)))
                                }
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-zinc-200/20 w-full space-y-1.5">
                            <div className="flex justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300">
                              <span>Progress Alokasi Dana Tabungan</span>
                              <span>{getTripProgress(selectedTrip.savings || 0, selectedTrip.budget).toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-zinc-200 dark:bg-zinc-900 overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${selectedTrip.savings >= selectedTrip.budget ? "bg-emerald-500" : "bg-gradient-to-r from-amber-500 to-amber-400"}`}
                                style={{ width: `${Math.min(getTripProgress(selectedTrip.savings || 0, selectedTrip.budget), 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Emergency Fund Advisor */}
                        <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-855 p-5 rounded-2xl space-y-4">
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <ShieldCheck className="w-4.5 h-4.5 text-violet-500" />
                            Travel Advisor: Dana Darurat
                          </h4>
                          <p className="text-[11px] text-zinc-500 font-semibold leading-relaxed">
                            Dana Darurat disisihkan untuk pengeluaran tak terduga (kecelakaan, sakit, kendala tiket, dll.).
                          </p>

                          <div className="flex items-center justify-between pt-2">
                            <div>
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold">Alokasi Dana Darurat</span>
                              <p className="text-base font-extrabold text-zinc-900 dark:text-white">
                                {formatCurrency(selectedTrip.budgetBreakdown?.emergencyFund || 0)}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-zinc-400 uppercase font-semibold block">Risk Category</span>
                              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border inline-block mt-1 ${emergencyStats.color}`}>
                                {emergencyStats.text}
                              </span>
                            </div>
                          </div>

                          <div className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold bg-white dark:bg-zinc-900/60 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 leading-relaxed">
                            💡 **Saran AI**: {
                              emergencyStats.percent < 5 
                                ? "Alokasi sangat rendah! Tingkatkan dana darurat minimal hingga 10% untuk memitigasi risiko perjalanan tak terduga."
                                : emergencyStats.percent <= 15
                                  ? "Anggaran darurat cukup baik. Namun jika bepergian jauh, pertimbangkan meningkatkannya hingga 15%."
                                  : "Persentase dana darurat Anda sangat aman. Perjalanan Anda terlindungi dari risiko finansial mendadak!"
                            }
                          </div>
                        </div>
                      </div>

                      {/* Saving action */}
                      {selectedTrip.status === "Saving" && (
                        <div className="border border-dashed border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">Menabung secara Terintegrasi</h5>
                            <p className="text-[11px] text-zinc-400 font-semibold">Tarik saldo dari akun kas / e-wallet dan masukkan ke tabungan perjalanan.</p>
                          </div>
                          <button
                            onClick={() => setShowSavingModal(true)}
                            className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
                          >
                            <Coins className="w-4 h-4" />
                            Tabung Sekarang
                          </button>
                        </div>
                      )}

                      {/* Active Phase actions */}
                      {selectedTrip.status === "Active" && (
                        <div className="border border-zinc-100 dark:border-zinc-850 bg-rose-500/5 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h5 className="font-extrabold text-xs text-rose-650 flex items-center gap-1.5">
                              <ShieldAlert className="w-4 h-4" />
                              Trip Aktif! Catat Pengeluaran Lapangan
                            </h5>
                            <p className="text-[11px] text-zinc-500 font-semibold">Catat setiap pengeluaran di lapangan untuk melakukan pemantauan anggaran otomatis.</p>
                          </div>
                          <button
                            onClick={() => {
                              setExpenseCategory("transport")
                              setExpenseAmount("")
                              setExpenseTitle("")
                              setShowExpenseModal(true)
                            }}
                            className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            Catat Pengeluaran Trip
                          </button>
                        </div>
                      )}

                      {/* Itinerary Section */}
                      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <CalendarRange className="w-4.5 h-4.5 text-violet-500" />
                            Rencana Itinerary Perjalanan
                          </h4>
                          <button
                            onClick={triggerAIItinerary}
                            className="flex items-center gap-1 text-[10px] font-black uppercase text-violet-650 hover:text-violet-500 bg-violet-500/10 px-2.5 py-1.5 rounded-xl cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3" />
                            ✨ Susun Rencana AI
                          </button>
                        </div>
                        
                        <div className="bg-zinc-50 dark:bg-zinc-955 p-4 rounded-xl text-xs font-semibold leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line border border-zinc-150 dark:border-zinc-850 min-h-[100px]">
                          {selectedTrip.review?.notes ? (
                            selectedTrip.review.notes
                          ) : (
                            <div className="text-center py-6 text-zinc-400 dark:text-zinc-500 font-medium">
                              Belum ada Itinerary. Gunakan tombol &quot;✨ Susun Rencana AI&quot; untuk membuat rancangan perjalanan harian instan.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: BUDGET BREAKDOWN */}
                  {activeTab === "budget" && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Alokasi Anggaran Kategori</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Edit alokasi anggaran detail. Total budget akan otomatis menyesuaikan.</p>
                        </div>
                        <button
                          onClick={triggerAIBudgetBreakdown}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 text-violet-650 hover:bg-violet-500/20 text-xs font-black uppercase tracking-wider cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 animate-bounce" />
                          ✨ Alokasi AI
                        </button>
                      </div>

                      <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 p-6 rounded-2xl space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {[
                            { key: "transport", label: "Transportasi", color: "bg-blue-500" },
                            { key: "accommodation", label: "Akomodasi (Hotel/Villa)", color: "bg-indigo-500" },
                            { key: "food", label: "Konsumsi (Makanan)", color: "bg-amber-500" },
                            { key: "tourism", label: "Wisata (Tiket masuk)", color: "bg-emerald-500" },
                            { key: "shopping", label: "Belanja & Souvenir", color: "bg-pink-500" },
                            { key: "emergencyFund", label: "Dana Darurat", color: "bg-red-500" },
                            { key: "other", label: "Lain-lain", color: "bg-zinc-500" }
                          ].map((cat) => {
                            const val = (selectedTrip.budgetBreakdown as any)?.[cat.key] || 0
                            return (
                              <div key={cat.key} className="space-y-1.5">
                                <label className="text-[10px] font-bold text-zinc-450 dark:text-zinc-500 uppercase flex items-center gap-1.5">
                                  <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                                  {cat.label}
                                </label>
                                <input
                                  type="number"
                                  value={val || ""}
                                  onChange={(e) => {
                                    const breakdown: any = { ...(selectedTrip.budgetBreakdown || {
                                      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
                                    }) };
                                    breakdown[cat.key] = Number(e.target.value) || 0;
                                    updateTrip(selectedTrip.id, { budgetBreakdown: breakdown });
                                  }}
                                  placeholder="Rp 0"
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-1.5 focus:ring-violet-500"
                                />
                              </div>
                            )
                          })}
                        </div>

                        <div className="pt-4 border-t border-zinc-200/20 flex items-center justify-between text-zinc-900 dark:text-white font-extrabold">
                          <span className="text-xs font-black uppercase">Total Anggaran Terhitung</span>
                          <span className="text-lg font-black text-violet-650 dark:text-violet-400">{formatCurrency(selectedTrip.budget)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB: AGENDA */}
                  {activeTab === "agenda" && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                            <CalendarRange className="w-4.5 h-4.5 text-violet-500" />
                            Agenda Perjalanan Harian
                          </h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Susun rincian kegiatan per jam untuk kelancaran perjalanan.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Add Agenda form */}
                        <div className="lg:col-span-1 bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3 h-fit">
                          <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Rencana Agenda</h5>
                          <div className="space-y-3.5">
                            <div className="grid grid-cols-3 gap-2">
                              <div className="col-span-1 space-y-1">
                                <label className="text-[9px] font-black uppercase text-zinc-400">Hari Ke</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={newAgendaItem.day}
                                  onChange={(e) => setNewAgendaItem({ ...newAgendaItem, day: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="col-span-1 space-y-1">
                                <label className="text-[9px] font-black uppercase text-zinc-400">Jam Mulai</label>
                                <input
                                  type="text"
                                  placeholder="08:00"
                                  value={newAgendaItem.startTime}
                                  onChange={(e) => setNewAgendaItem({ ...newAgendaItem, startTime: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                                />
                              </div>
                              <div className="col-span-1 space-y-1">
                                <label className="text-[9px] font-black uppercase text-zinc-400">Jam Selesai</label>
                                <input
                                  type="text"
                                  placeholder="10:00"
                                  value={newAgendaItem.endTime}
                                  onChange={(e) => setNewAgendaItem({ ...newAgendaItem, endTime: e.target.value })}
                                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-zinc-400">Aktivitas / Kegiatan</label>
                              <input
                                type="text"
                                placeholder="Tulis nama aktivitas..."
                                value={newAgendaItem.activity}
                                onChange={(e) => setNewAgendaItem({ ...newAgendaItem, activity: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-zinc-400">Lokasi (Opsional)</label>
                              <input
                                type="text"
                                placeholder="Nama tempat atau jalan..."
                                value={newAgendaItem.location}
                                onChange={(e) => setNewAgendaItem({ ...newAgendaItem, location: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-zinc-400">Catatan Pendukung (Opsional)</label>
                              <textarea
                                rows={2}
                                placeholder="Catatan tambahan..."
                                value={newAgendaItem.notes}
                                onChange={(e) => setNewAgendaItem({ ...newAgendaItem, notes: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none resize-none"
                              />
                            </div>

                            <button
                              onClick={handleAddAgendaItem}
                              className="w-full py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-95"
                            >
                              Tambah Agenda
                            </button>
                          </div>
                        </div>

                        {/* Agenda Timeline List */}
                        <div className="lg:col-span-2 space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-none">
                          {selectedTrip.agenda && selectedTrip.agenda.length > 0 ? (
                            Array.from(new Set(selectedTrip.agenda.map(a => a.day)))
                              .sort((a, b) => a - b)
                              .map(dayNum => {
                                const dayItems = (selectedTrip.agenda as TravelAgendaItem[]).filter(a => a.day === dayNum)
                                return (
                                  <div key={dayNum} className="space-y-3">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-black uppercase tracking-widest text-violet-650 dark:text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20">
                                        Hari Ke-{dayNum}
                                      </span>
                                    </div>
                                    <div className="border-l-2 border-zinc-200 dark:border-zinc-800 pl-4 ml-4 space-y-4">
                                      {dayItems.map(item => (
                                        <div key={item.id} className="relative group bg-zinc-50 dark:bg-zinc-955 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                                          {/* Timeline Bullet */}
                                          <div className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-violet-500 ring-4 ring-white dark:ring-zinc-900" />
                                          
                                          {/* Delete Button */}
                                          <button
                                            onClick={() => handleDeleteAgendaItem(item.id)}
                                            className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>

                                          <div className="flex items-center gap-2 mb-1.5">
                                            <span className="text-[10px] font-black text-violet-650 dark:text-violet-400">
                                              {item.startTime} - {item.endTime}
                                            </span>
                                            {item.location && (
                                              <>
                                                <span className="text-zinc-300 dark:text-zinc-700 font-black">•</span>
                                                <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-extrabold flex items-center gap-0.5">
                                                  <MapPin className="w-3 h-3 text-rose-500" />
                                                  {item.location}
                                                </span>
                                              </>
                                            )}
                                          </div>

                                          <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{item.activity}</h5>
                                          {item.notes && (
                                            <p className="text-[10.5px] font-medium text-zinc-550 dark:text-zinc-450 mt-1.5 leading-relaxed bg-white dark:bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-200/20">
                                              {item.notes}
                                            </p>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )
                              })
                          ) : (
                            <div className="text-center py-12 bg-zinc-50 dark:bg-zinc-950/40 rounded-3xl text-zinc-455 border border-dashed border-zinc-205 dark:border-zinc-850 font-bold text-xs flex flex-col items-center justify-center">
                              <CalendarRange className="w-10 h-10 text-zinc-400 mb-2.5" />
                              Belum ada agenda kegiatan yang dicatat.
                              <span className="text-[10px] font-semibold text-zinc-400 mt-1 block">Silakan tambahkan menggunakan form di sebelah kiri.</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: CHECKLIST */}
                  {activeTab === "checklist" && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Kebutuhan &amp; Checklist Barang</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Centang kebutuhan yang selesai dipersiapkan.</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={triggerAIChecklist}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 text-violet-650 hover:bg-violet-500/20 text-xs font-black uppercase tracking-wider cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4 animate-bounce" />
                            ✨ Rekomendasi Checklist AI
                          </button>
                        </div>
                      </div>

                      {/* Add Checklist form */}
                      <div className="bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
                        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Item Kebutuhan</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                          <input
                            type="text"
                            placeholder="Nama barang / kebutuhan"
                            value={newChecklistItem.name}
                            onChange={(e) => setNewChecklistItem({ ...newChecklistItem, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 text-zinc-900 dark:text-white"
                          />
                          <select
                            value={newChecklistItem.category}
                            onChange={(e) => setNewChecklistItem({ ...newChecklistItem, category: e.target.value as any })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                          >
                            {["Pakaian", "Dokumen", "Elektronik", "Mandi & Kosmetik", "Obat-obatan", "Perlengkapan", "Lain-lain"].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Estimasi biaya (opsional)"
                            value={newChecklistItem.estimatedCost}
                            onChange={(e) => setNewChecklistItem({ ...newChecklistItem, estimatedCost: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white"
                          />
                          <button
                            onClick={handleAddChecklist}
                            className="w-full px-4 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
                          >
                            Tambah Item
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
                          <input
                            type="text"
                            placeholder="Catatan tambahan (misal: Beli di Tokopedia)"
                            value={newChecklistItem.notes}
                            onChange={(e) => setNewChecklistItem({ ...newChecklistItem, notes: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="URL Referensi (misal: https://tokopedia.com/...)"
                            value={newChecklistItem.referenceLinks}
                            onChange={(e) => setNewChecklistItem({ ...newChecklistItem, referenceLinks: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                          />
                        </div>
                      </div>

                      {/* Checklist category filters */}
                      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {["All", "Pakaian", "Dokumen", "Elektronik", "Mandi & Kosmetik", "Obat-obatan", "Perlengkapan", "Lain-lain"].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setChecklistFilter(cat)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer ${
                              checklistFilter === cat
                                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white"
                                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Checklist table */}
                      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-850 text-zinc-400 font-bold uppercase tracking-wider text-[9px]">
                              <th className="p-3 w-10">Status</th>
                              <th className="p-3">Nama Item</th>
                              <th className="p-3">Kategori</th>
                              <th className="p-3">Estimasi Biaya</th>
                              <th className="p-3">Catatan / Link</th>
                              <th className="p-3 w-10 text-center">Hapus</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredChecklist.map((item) => (
                              <tr key={item.id} className="border-b border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/50 dark:hover:bg-zinc-850/50 font-semibold">
                                <td className="p-3 text-center">
                                  <button
                                    onClick={() => toggleChecklist(item.id)}
                                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                                      item.status === "Done"
                                        ? "bg-violet-600 border-violet-650 text-white"
                                        : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-transparent"
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                                <td className={`p-3 ${item.status === "Done" ? "line-through text-zinc-400" : "text-zinc-900 dark:text-white"}`}>
                                  {item.name}
                                </td>
                                <td className="p-3">
                                  <span className="text-[8px] font-black uppercase border px-2 py-0.5 rounded-full bg-zinc-150 dark:bg-zinc-800 text-zinc-500">
                                    {item.category}
                                  </span>
                                </td>
                                <td className="p-3 font-bold text-zinc-800 dark:text-zinc-200">
                                  {item.estimatedCost > 0 ? formatCurrency(item.estimatedCost) : "-"}
                                </td>
                                <td className="p-3 text-zinc-500 dark:text-zinc-400 max-w-[200px] truncate text-[11px]">
                                  {item.notes && <span className="block font-medium">{item.notes}</span>}
                                  {item.referenceLinks && (
                                    <a
                                      href={item.referenceLinks}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-violet-505 hover:underline block truncate font-bold"
                                    >
                                      Referensi Link
                                    </a>
                                  )}
                                </td>
                                <td className="p-3 text-center">
                                  <button
                                    onClick={() => deleteChecklist(item.id)}
                                    className="text-zinc-450 hover:text-red-500 p-1 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}

                            {filteredChecklist.length === 0 && (
                              <tr>
                                <td colSpan={6} className="p-10 text-center text-zinc-400 font-medium">
                                  Belum ada kebutuhan di kategori ini.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: RESEARCH */}
                  {activeTab === "research" && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Riset &amp; Perbandingan Biaya</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Catat hasil riset vendor, hotel, dan transportasi sebelum memesan.</p>
                        </div>
                      </div>

                      {/* Add Research form */}
                      <div className="bg-zinc-50 dark:bg-zinc-955 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
                        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Data Riset</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                          <select
                            value={newResearchItem.category}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, category: e.target.value as any })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                          >
                            {["Transport", "Hotel", "Food", "Tourism", "Rental Vehicle", "Emergency"].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Nama Vendor / Hotel / Maskapai"
                            value={newResearchItem.vendor}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, vendor: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
                          />
                          <input
                            type="number"
                            placeholder="Harga Rp"
                            value={newResearchItem.price}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, price: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white"
                          />
                          <button
                            onClick={handleAddResearch}
                            className="w-full px-4 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
                          >
                            Simpan Riset
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="date"
                            value={newResearchItem.researchDate}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, researchDate: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="URL Tautan Referensi"
                            value={newResearchItem.referenceUrl}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, referenceUrl: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Catatan hasil riset (misal: Sudah termasuk sarapan)"
                            value={newResearchItem.notes}
                            onChange={(e) => setNewResearchItem({ ...newResearchItem, notes: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                          />
                        </div>

                        {newResearchItem.category === "Transport" && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
                            <input
                              type="text"
                              placeholder="Titik Keberangkatan (misal: Gambir)"
                              value={newResearchItem.departurePoint}
                              onChange={(e) => setNewResearchItem({ ...newResearchItem, departurePoint: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                            />
                            <input
                              type="text"
                              placeholder="Titik Turun / Tujuan (misal: Bandung)"
                              value={newResearchItem.arrivalPoint}
                              onChange={(e) => setNewResearchItem({ ...newResearchItem, arrivalPoint: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white"
                            />
                          </div>
                        )}
                      </div>

                      {/* Research entries list */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedTrip.research?.map((res) => (
                          <div 
                            key={res.id} 
                            className="bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 p-4.5 rounded-2xl relative group"
                          >
                            <button
                              onClick={() => deleteResearch(res.id)}
                              className="absolute top-3 right-3 text-zinc-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border border-sky-500/20 text-sky-500 bg-sky-500/10">
                                {res.category}
                              </span>
                              <span className="text-[10px] text-zinc-400 font-bold">{res.researchDate}</span>
                            </div>

                            <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{res.vendor}</h5>
                            <p className="text-sm font-black text-violet-650 dark:text-violet-400 mt-1">{formatCurrency(res.price)}</p>

                            {res.category === "Transport" && (res.departurePoint || res.arrivalPoint) && (
                              <div className="text-[10px] font-bold text-zinc-550 dark:text-zinc-400 mt-1.5 flex items-center gap-1.5 bg-zinc-100/50 dark:bg-zinc-900/60 p-2 rounded-xl border border-zinc-200/20">
                                <span className="truncate">{res.departurePoint || "Gambir"}</span>
                                <span className="text-violet-500 font-extrabold">&rarr;</span>
                                <span className="truncate">{res.arrivalPoint || "Bandung"}</span>
                              </div>
                            )}
                            
                            {res.notes && <p className="text-[10px] font-medium text-zinc-550 dark:text-zinc-400 mt-2 bg-white dark:bg-zinc-900/60 p-2 rounded-lg border border-zinc-100 dark:border-zinc-800">{res.notes}</p>}
                            {res.referenceUrl && (
                              <a 
                                href={res.referenceUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-[10px] font-black text-violet-500 hover:underline inline-flex items-center gap-0.5 mt-2.5"
                              >
                                Buka Link Website
                                <ChevronRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        ))}

                        {(selectedTrip.research?.length || 0) === 0 && (
                          <div className="col-span-2 text-center py-10 bg-zinc-50 dark:bg-zinc-950 rounded-2xl text-zinc-400 border border-dashed border-zinc-205 dark:border-zinc-800 font-medium">
                            Belum ada data riset biaya. Gunakan form di atas untuk mencatat riset pertama Anda.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: TRIP REVIEW */}
                  {activeTab === "review" && selectedTrip.status === "Completed" && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Evaluasi &amp; Review Perjalanan</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Analisis hasil pengeluaran aktual vs anggaran rencana setelah trip selesai.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Tingkat Efisiensi Biaya</span>
                          <p className="text-2xl font-black text-emerald-500 mt-1">
                            {selectedTrip.budget > 0 
                              ? `${((selectedTrip.budget - selectedTrip.spent) / selectedTrip.budget * 100).toFixed(0)}%` 
                              : "0%"
                            }
                          </p>
                          <span className="text-[9px] text-zinc-400 block mt-0.5">Anggaran Terselamatkan</span>
                        </div>

                        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Selisih Pengeluaran</span>
                          <p className={`text-2xl font-black mt-1 ${selectedTrip.budget - selectedTrip.spent >= 0 ? "text-emerald-500" : "text-red-505"}`}>
                            {formatCurrency(selectedTrip.budget - selectedTrip.spent)}
                          </p>
                          <span className="text-[9px] text-zinc-400 block mt-0.5">
                            {selectedTrip.budget - selectedTrip.spent >= 0 ? "Lebih Hemat" : "Overbudget"}
                          </span>
                        </div>

                        <div className="bg-zinc-50 dark:bg-zinc-950 p-5 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-center">
                          <span className="text-[10px] text-zinc-400 uppercase font-semibold">Kategori Terbesar</span>
                          <p className="text-base font-extrabold text-zinc-900 dark:text-white mt-2 truncate">
                            {selectedTrip.review?.biggestCategory || "Akomodasi (Hotel)"}
                          </p>
                          <span className="text-[9px] text-zinc-400 block mt-0.5">Pengeluaran Tertinggi</span>
                        </div>
                      </div>

                      {/* Review Editor Form */}
                      <div className="bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 p-5 rounded-2xl space-y-4">
                        <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Catatan Evaluasi Pengalaman</h5>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="text-[9px] font-black uppercase text-zinc-450 dark:text-zinc-500 block mb-1">Ringkasan Singkat Trip</label>
                            <input
                              type="text"
                              value={selectedTrip.review?.summary || ""}
                              onChange={(e) => {
                                const rev = selectedTrip.review || { summary: "", costEfficiency: 100, biggestCategory: "Akomodasi", notes: "", lessonsLearned: "" }
                                updateTrip(selectedTrip.id, { review: { ...rev, summary: e.target.value } })
                              }}
                              placeholder="Misal: Trip Bandung sangat memuaskan..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="text-[9px] font-black uppercase text-zinc-455 dark:text-zinc-500 block mb-1">Pelajaran yang Diambil (Lessons Learned)</label>
                            <textarea
                              rows={3}
                              value={selectedTrip.review?.lessonsLearned || ""}
                              onChange={(e) => {
                                const rev = selectedTrip.review || { summary: "", costEfficiency: 100, biggestCategory: "Akomodasi", notes: "", lessonsLearned: "" }
                                updateTrip(selectedTrip.id, { review: { ...rev, lessonsLearned: e.target.value } })
                              }}
                              placeholder="Misal: Jangan sewa mobil, gunakan motor untuk menghindari macet..."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 6: KNOWLEDGE BASE */}
                  {activeTab === "knowledge" && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white uppercase tracking-wider">Travel Knowledge Base</h4>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Tulis ulasan hotel, kuliner, dan tips transportasi untuk referensi masa depan.</p>
                        </div>
                      </div>

                      {/* Add Knowledge form */}
                      <div className="bg-zinc-50 dark:bg-zinc-950 p-4.5 rounded-2xl border border-zinc-150 dark:border-zinc-850 space-y-3">
                        <h5 className="font-extrabold text-[10px] text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Konten Ulasan</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <select
                            value={newKnowledgeItem.category}
                            onChange={(e) => setNewKnowledgeItem({ ...newKnowledgeItem, category: e.target.value as any })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                          >
                            {["Hotel", "Transport", "Food", "Tourism", "Experience"].map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Nama Tempat / Hotel / Kuliner"
                            value={newKnowledgeItem.title}
                            onChange={(e) => setNewKnowledgeItem({ ...newKnowledgeItem, title: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
                          />
                          <select
                            value={newKnowledgeItem.rating}
                            onChange={(e) => setNewKnowledgeItem({ ...newKnowledgeItem, rating: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                          >
                            {[5, 4, 3, 2, 1].map(r => (
                              <option key={r} value={r}>Rating: {r} Bintang</option>
                            ))}
                          </select>
                        </div>
                        <div className="flex gap-3">
                          <input
                            type="text"
                            placeholder="Detail ulasan pribadi (misal: Nyaman, wifi kencang, tapi sarapan biasa)"
                            value={newKnowledgeItem.notes}
                            onChange={(e) => setNewKnowledgeItem({ ...newKnowledgeItem, notes: e.target.value })}
                            className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white"
                          />
                          <button
                            onClick={handleAddKnowledge}
                            className="px-6 py-2 rounded-xl nx-btn-primary-solid text-white text-xs font-bold shadow-sm cursor-pointer"
                          >
                            Simpan Ulasan
                          </button>
                        </div>
                      </div>

                      {/* Knowledge list */}
                      <div className="space-y-3">
                        {selectedTrip.knowledgeBase?.map((item) => (
                          <div 
                            key={item.id} 
                            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 p-4.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded-full border border-sky-500/20 text-sky-505 bg-sky-500/10">
                                  {item.category}
                                </span>
                                <div className="flex items-center text-amber-500">
                                  {Array.from({ length: item.rating }).map((_, i) => (
                                    <Star key={i} className="w-3 h-3 fill-current" />
                                  ))}
                                </div>
                              </div>
                              <h5 className="font-extrabold text-xs text-zinc-900 dark:text-white">{item.title}</h5>
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">{item.notes}</p>
                            </div>
                          </div>
                        ))}

                        {(selectedTrip.knowledgeBase?.length || 0) === 0 && (
                          <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-955 rounded-2xl text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 font-medium">
                            Belum ada ulasan tersimpan untuk trip ini.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
          </motion.div>
        </div>
      ) : (
        <motion.div variants={itemVariants} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 shadow-sm text-center">
          <Plane className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
          <p className="text-sm font-bold text-zinc-550 dark:text-zinc-400">Belum ada perjalanan</p>
          <p className="text-[10px] text-zinc-400 mt-1">Mulai rencanakan perjalanan pertama Anda sekarang.</p>
        </motion.div>
      )}

      {/* TRAVEL KNOWLEDGE BASE DIRECTORY */}
      {allReviews.length > 0 && (
        <motion.div variants={itemVariants} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black uppercase text-zinc-900 dark:text-white tracking-wider flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-violet-500" />
            Direktori Evaluasi &amp; Pembelajaran Perjalanan Global
          </h3>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-semibold leading-relaxed mt-0.5">
            Daftar pelajaran berharga dan ulasan vendor dari perjalanan masa lalu untuk referensi perencanaan trip berikutnya.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {allReviews.map(trip => (
              <div key={trip.id} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-4.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-zinc-900 dark:text-white">{trip.name} ({trip.destination})</span>
                  <span className="text-[9px] text-zinc-400 font-semibold">{formatShortDate(trip.startDate)}</span>
                </div>
                
                {trip.review?.summary && (
                  <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                    <span className="text-[8px] font-black uppercase text-zinc-400 block mb-0.5">Ringkasan</span>
                    <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">{trip.review.summary}</p>
                  </div>
                )}

                {trip.review?.lessonsLearned && (
                  <div className="bg-violet-500/5 p-3 rounded-xl border border-violet-500/10">
                    <span className="text-[8px] font-black uppercase text-violet-500 block mb-0.5">Lessons Learned</span>
                    <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">{trip.review.lessonsLearned}</p>
                  </div>
                )}

                {trip.knowledgeBase && trip.knowledgeBase.length > 0 && (
                  <div className="space-y-1.5 pt-1.5">
                    <span className="text-[8px] font-black uppercase text-zinc-400 block">Ulasan Tempat</span>
                    {trip.knowledgeBase.map(kb => (
                      <div key={kb.id} className="flex justify-between items-center text-[10px] font-semibold text-zinc-550 bg-white dark:bg-zinc-900/40 p-1.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                        <span>{kb.title} ({kb.category})</span>
                        <span className="text-amber-500 font-bold">★ {kb.rating}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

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
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-850">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Buat Rencana Perjalanan Baru
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Nama Rencana Trip
                  </label>
                  <input
                    type="text"
                    value={newTrip.name}
                    onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                    placeholder="Contoh: Liburan Bali 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Kota Destinasi
                  </label>
                  <input
                    type="text"
                    value={newTrip.destination}
                    onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                    placeholder="Contoh: Denpasar, Bali"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      value={newTrip.startDate}
                      onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      value={newTrip.endDate}
                      onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-850">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddTrip}
                  className="flex-1 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
                >
                  Simpan Rencana Trip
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
            onClick={() => setShowSavingModal(false)}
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
                  onClick={() => setShowSavingModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Pilih Dompet / Akun Sumber Kas
                  </label>
                  <select
                    value={savingSourceAccount}
                    onChange={(e) => setSavingSourceAccount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="">Pilih Dompet</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} - {formatCurrency(acc.balance)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">
                    Nominal Setoran Tabungan
                  </label>
                  <input
                    type="number"
                    value={savingAmount}
                    onChange={(e) => setSavingAmount(e.target.value)}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowSavingModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddSaving}
                  className="flex-1 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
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
            onClick={() => setShowExpenseModal(false)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <TrendingUp className="w-5 h-5 text-rose-500" />
                  Catat Pengeluaran Trip
                </h3>
                <button
                  onClick={() => setShowExpenseModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Nama / Keterangan Pengeluaran
                  </label>
                  <input
                    type="text"
                    value={expenseTitle}
                    onChange={(e) => setExpenseTitle(e.target.value)}
                    placeholder="Contoh: Tiket wisata / Makan Siang"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Kategori Pengeluaran
                  </label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="transport">Transportasi</option>
                    <option value="accommodation">Akomodasi</option>
                    <option value="food">Konsumsi (Makanan)</option>
                    <option value="tourism">Wisata</option>
                    <option value="shopping">Belanja</option>
                    <option value="emergencyFund">Dana Darurat</option>
                    <option value="other">Lain-lain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">
                    Nominal Pengeluaran
                  </label>
                  <input
                    type="number"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    placeholder="Rp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setShowExpenseModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleAddExpenseClick}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EXPENSE PROTECTION WARNING MODAL */}
      <AnimatePresence>
        {showExpenseWarning && pendingExpense && (
          <motion.div
            key="expense-warning-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-red-500/30 space-y-4"
            >
              <div className="flex items-center gap-3 text-red-500">
                <div className="p-2 rounded-xl bg-red-500/10">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Peringatan Anggaran Terlewati!
                </h3>
              </div>

              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed font-semibold">
                Pengeluaran sebesar **{formatCurrency(pendingExpense.amount)}** untuk kategori **{pendingExpense.category.toUpperCase()}** terdeteksi akan **melebihi batas anggaran** (overbudget) yang direncanakan!
              </p>

              <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-[10px] font-bold text-red-600 dark:text-red-400 space-y-1">
                <div className="flex justify-between">
                  <span>Nama:</span>
                  <span>{pendingExpense.title}</span>
                </div>
                <div className="flex justify-between">
                  <span>Jumlah:</span>
                  <span>{formatCurrency(pendingExpense.amount)}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-red-500/10 mt-1">
                  <span>Sisa Anggaran:</span>
                  <span>{formatCurrency(selectedTrip ? Math.max(0, selectedTrip.budget - selectedTrip.spent) : 0)}</span>
                </div>
              </div>

              <p className="text-[10px] text-zinc-400 font-bold text-center">
                Apakah Anda yakin ingin tetap menyimpan transaksi pengeluaran ini secara paksa?
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowExpenseWarning(false)
                    setPendingExpense(null)
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batalkan
                </button>
                <button
                  onClick={() => processAddExpense(pendingExpense.amount, pendingExpense.category, pendingExpense.title)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors shadow-md cursor-pointer"
                >
                  Ya, Tetap Simpan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI CAPABILITY TRANSPARENCY REQUEST MODAL */}
      <AnimatePresence>
        {showAIRequestModal && (
          <motion.div
            key="ai-request-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowAIRequestModal(null)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-xl rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-pulse" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Data Transparency Dashboard
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIRequestModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Data transparency info */}
              <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-150 dark:border-zinc-850 text-[10px] space-y-2 font-semibold">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Tujuan Analisis:</span>
                  <span className="text-zinc-905 dark:text-white text-right font-bold">{showAIRequestModal.purpose}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Data yang Diakses:</span>
                  <span className="text-zinc-905 dark:text-white font-mono text-[9px] font-bold">{showAIRequestModal.accessedData.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Penyedia Model (AI Provider):</span>
                  <span className="text-violet-505 font-black">{showAIRequestModal.provider}</span>
                </div>
              </div>

              {/* AI Generated Content Editable Area */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Hasil Rekomendasi AI (Dapat Diedit Manual):</label>
                
                {showAIRequestModal.type === "checklist" && Array.isArray(aiOutputEdited) && (
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {aiOutputEdited.map((item: any, i: number) => (
                      <div key={i} className="flex gap-2 items-center bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => {
                            const updated = [...aiOutputEdited]
                            updated[i].name = e.target.value
                            setAiOutputEdited(updated)
                          }}
                          className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold px-2 py-1 rounded-lg dark:text-white"
                        />
                        <select
                           value={item.category}
                           onChange={(e) => {
                             const updated = [...aiOutputEdited]
                             updated[i].category = e.target.value
                             setAiOutputEdited(updated)
                           }}
                           className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-bold px-1 py-1 rounded-lg dark:text-white"
                         >
                           {["Pakaian", "Dokumen", "Elektronik", "Mandi & Kosmetik", "Obat-obatan", "Perlengkapan", "Lain-lain"].map(cat => (
                             <option key={cat} value={cat}>{cat}</option>
                           ))}
                         </select>
                        <input
                          type="number"
                          value={item.estimatedCost}
                          onChange={(e) => {
                            const updated = [...aiOutputEdited]
                            updated[i].estimatedCost = Number(e.target.value) || 0
                            setAiOutputEdited(updated)
                          }}
                          className="w-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold px-2 py-1 rounded-lg text-right dark:text-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {showAIRequestModal.type === "budget" && aiOutputEdited && (
                  <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto">
                    {Object.keys(aiOutputEdited).map((key) => (
                      <div key={key} className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-zinc-400">{key}</label>
                        <input
                          type="number"
                          value={aiOutputEdited[key]}
                          onChange={(e) => {
                            setAiOutputEdited({
                              ...aiOutputEdited,
                              [key]: Number(e.target.value) || 0
                            })
                          }}
                          className="w-full px-3 py-1.5 rounded-xl bg-zinc-550 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-bold dark:text-white"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {showAIRequestModal.type === "itinerary" && typeof aiOutputEdited === "string" && (
                  <textarea
                    rows={8}
                    value={aiOutputEdited}
                    onChange={(e) => setAiOutputEdited(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-850 text-xs font-medium dark:text-white focus:outline-none"
                  />
                )}
              </div>

              {/* Revision note for AI learning */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-400 dark:text-zinc-500">
                  Mengapa Anda merevisi hasil AI ini? (Catatan Umpan Balik AI Learning)
                </label>
                <input
                  type="text"
                  placeholder="Misal: Saya ingin menghemat biaya penginapan..."
                  value={aiRevisionReason}
                  onChange={(e) => setAiRevisionReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 text-xs font-semibold placeholder-zinc-450 dark:text-white"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAIRequestModal(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAIResult}
                  className="flex-1 px-4 py-2.5 rounded-xl nx-btn-primary-solid text-white text-xs font-bold transition-colors shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PUBLIC SHARE MODAL */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            key="share-modal"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Send className="w-5 h-5 text-violet-500" />
                  Bagikan Rencana Perjalanan
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                  Gunakan tautan di bawah ini untuk membagikan checklist barang bawaan, estimasi budget, dan agenda harian Anda ke orang lain secara publik.
                </p>

                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black tracking-widest text-zinc-400">Tautan Publik Share</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareLink}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-zinc-550 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-[11px] font-bold text-zinc-650 dark:text-zinc-300 outline-none"
                    />
                    <button
                      onClick={() => {
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(shareLink)
                        }
                        alert("Tautan berhasil disalin ke clipboard!")
                      }}
                      className="px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-800 dark:text-white transition-colors cursor-pointer"
                    >
                      Salin
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href={getWhatsAppShareUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.835-3c1.654.982 3.51 1.5 5.409 1.5 5.565 0 10.093-4.52 10.096-10.077.002-2.691-1.041-5.22-2.939-7.121C17.556 3.398 15.034 2.35 12.348 2.35 6.786 2.35 2.26 6.87 2.257 12.43c-.002 1.798.465 3.553 1.353 5.086L2.6 21.847l4.292-1.127z"/>
                    </svg>
                    Bagikan ke WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}

export default TravelPage
