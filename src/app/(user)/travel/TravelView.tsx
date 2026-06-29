"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { formatCurrency } from "@/lib/formatter"
import { Plane, Plus, Info, Wallet, CalendarRange, CheckSquare, Search, Award, BookOpen } from "lucide-react"
import { Trip, TravelChecklistItem, TravelResearchItem, TravelReview, TravelKnowledgeItem, TravelAgendaItem } from "@/types"
import TripEmptyState from "./components/TripEmptyState"
import StatsCards from "./components/StatsCards"
import TripSidebar from "./components/TripSidebar"
import TripHeader from "./components/TripHeader"
import TripOverviewTab from "./components/TripOverviewTab"
import TripBudgetTab from "./components/TripBudgetTab"
import TripAgendaTab from "./components/TripAgendaTab"
import TripChecklistTab from "./components/TripChecklistTab"
import TripResearchTab from "./components/TripResearchTab"
import TripReviewTab from "./components/TripReviewTab"
import TripKnowledgeTab from "./components/TripKnowledgeTab"
import AddTripModal from "./components/AddTripModal"
import AddSavingModal from "./components/AddSavingModal"
import AddExpenseModal from "./components/AddExpenseModal"
import ExpenseWarningModal from "./components/ExpenseWarningModal"
import AITransparencyModal from "./components/AITransparencyModal"
import ShareModal from "./components/ShareModal"
import KnowledgeBaseDirectory from "./components/KnowledgeBaseDirectory"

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

export default function TravelView() {
  const { 
    trips, addTrip, addTripExpense, addTripSaving, 
    updateTrip, accounts, logAIFeedback, addActivityLog, addNotification,
    currentUser, verifyAIQuota, incrementAIUsage
  } = useApp()

  const [selectedTripId, setSelectedTripId] = useState<string | null>(null)
  
  useEffect(() => {
    if (trips.length > 0 && !selectedTripId) {
      const active = trips.find(t => t.status === "ACTIVE")
      const upcoming = trips.find(t => t.status === "READY" || t.status === "SAVING")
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

  const [sidebarTab, setSidebarTab] = useState<'berjalan' | 'terdekat' | 'rencana' | 'riwayat'>('berjalan')

  useEffect(() => {
    if (selectedTripId && trips.length > 0) {
      const trip = trips.find(t => t.id === selectedTripId)
      if (trip) {
        if (trip.status === "ACTIVE") {
          setSidebarTab("berjalan")
        } else if (trip.status === "SAVING" || trip.status === "READY") {
          setSidebarTab("terdekat")
        } else if (trip.status === "PLANNING") {
          setSidebarTab("rencana")
        } else if (trip.status === "COMPLETED" || trip.status === "CANCELLED") {
          setSidebarTab("riwayat")
        }
      }
    }
  }, [selectedTripId, trips])

  const [activeTab, setActiveTab] = useState("overview")

  const [showAddModal, setShowAddModal] = useState(false)
  const [showSavingModal, setShowSavingModal] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  
  const [showExpenseWarning, setShowExpenseWarning] = useState(false)
  const [pendingExpense, setPendingExpense] = useState<{ amount: number, category: string, title: string } | null>(null)

  const [showAIRequestModal, setShowAIRequestModal] = useState<{
    type: "checklist" | "budget" | "itinerary" | "recommendation" | "evaluation";
    purpose: string;
    accessedData: string[];
    provider: string;
  } | null>(null)
  const [aiOutput, setAiOutput] = useState<any>(null)
  const [aiOutputEdited, setAiOutputEdited] = useState<any>(null)
  const [aiRevisionReason, setAiRevisionReason] = useState("")

  const [newTrip, setNewTrip] = useState({ 
    title: "", destination: "", startDate: "", endDate: "",
    transport: "0", accommodation: "0", food: "0", tourism: "0", shopping: "0", emergencyFund: "0", other: "0"
  })
  const [savingAmount, setSavingAmount] = useState("")
  const [savingSourceAccount, setSavingSourceAccount] = useState("")
  const [expenseAmount, setExpenseAmount] = useState("")
  const [expenseCategory, setExpenseCategory] = useState("transport")
  const [expenseTitle, setExpenseTitle] = useState("")

  const [newChecklistItem, setNewChecklistItem] = useState({
    title: "", category: "Pakaian" as any, estimatedCost: "", notes: "", referenceLinks: ""
  })
  const [checklistFilter, setChecklistFilter] = useState<string>("All")

  const [newResearchItem, setNewResearchItem] = useState({
    category: "Transport" as any, vendor: "", price: "",
    researchDate: new Date().toISOString().split("T")[0],
    referenceUrl: "", notes: "", departurePoint: "", arrivalPoint: ""
  })

  const [newAgendaItem, setNewAgendaItem] = useState({
    day: "1", startTime: "", endTime: "", activity: "", location: "", notes: ""
  })

  const [showShareModal, setShowShareModal] = useState(false)
  const [shareLink, setShareLink] = useState("")

  const [newKnowledgeItem, setNewKnowledgeItem] = useState({
    category: "Hotel" as any, title: "", rating: 5, notes: ""
  })

  const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0)
  const totalSpent = trips.reduce((sum, t) => sum + t.actualExpense, 0)
  const totalSavings = trips.reduce((sum, t) => sum + (t.savedAmount || 0), 0)

  const activeTrips = trips.filter(t => t.status === "ACTIVE")
  const upcomingTrips = trips.filter(t => t.status === "SAVING" || t.status === "READY")
  const planningTrips = trips.filter(t => t.status === "PLANNING")
  const historicalTrips = trips.filter(t => t.status === "COMPLETED" || t.status === "CANCELLED")

  const getTripProgress = (savedAmount: number, budget: number) => {
    if (budget === 0) return 0
    return (savedAmount / budget) * 100
  }

  const handleAddTrip = () => {
    if (!newTrip.title || !newTrip.destination || !newTrip.startDate || !newTrip.endDate) {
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
      title: newTrip.title,
      destination: newTrip.destination,
      budget: computedBudget,
      actualExpense: 0,
      savedAmount: 0,
      status: "PLANNING",
      startDate: newTrip.startDate,
      endDate: newTrip.endDate,
      budgetBreakdown: { transport, accommodation, food, tourism, shopping, emergencyFund, other },
      checklist: [],
      research: [],
      knowledgeBase: []
    }

    addTrip(tripData)
    addActivityLog({
      id: `act-add-trip-${Date.now()}`,
      type: "TRAVEL",
      title: "Rencana Perjalanan Dibuat",
      description: `Rencana trip baru '${newTrip.title}' ke ${newTrip.destination} berhasil dibuat.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
    setNewTrip({ title: "", destination: "", startDate: "", endDate: "",
      transport: "0", accommodation: "0", food: "0", tourism: "0", shopping: "0", emergencyFund: "0", other: "0" })
    setSelectedTripId(tripId)
    setShowAddModal(false)
  }

  const handleAddSaving = () => {
    if (!savingAmount || !savingSourceAccount || !selectedTrip) return
    const amount = Number(savingAmount)
    addTripSaving(selectedTrip.id, amount, savingSourceAccount)
    addNotification({
      id: `notif-save-${Date.now()}`,
      category: "FINANCE",
      title: "Tabungan Perjalanan Berhasil",
      description: `Berhasil menyisihkan ${formatCurrency(amount)} untuk trip '${selectedTrip.title}'.`,
      time: "Baru saja",
      unread: true,
    })
    setSavingAmount("")
    setSavingSourceAccount("")
    setShowSavingModal(false)
  }

  const handleAddExpenseClick = () => {
    if (!expenseAmount || !selectedTrip) return
    const amount = Number(expenseAmount)
    const cat = expenseCategory.toLowerCase()
    const breakdown = selectedTrip.budgetBreakdown || {
      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
    }
    const catBudget = (breakdown as any)[cat] || 0
    const currentCatSpent = selectedTrip.actualExpense * 0.3
    const willExceedCat = (currentCatSpent + amount) > catBudget
    const willExceedTotal = (selectedTrip.actualExpense + amount) > selectedTrip.budget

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
    addActivityLog({
      id: `act-trip-exp-${Date.now()}`,
      type: "TRAVEL",
      title: "Pengeluaran Perjalanan",
      description: `Mencatat pengeluaran '${title}' sebesar ${formatCurrency(amount)} untuk trip '${selectedTrip.title}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
    const newSpent = selectedTrip.actualExpense + amount
    if (newSpent >= selectedTrip.budget) {
      addNotification({
        id: `notif-limit-${Date.now()}`,
        category: "TRAVEL",
        title: "Batas Anggaran Terlewati",
        description: `Pengeluaran untuk trip '${selectedTrip.title}' telah melebihi target anggaran sebesar ${formatCurrency(newSpent - selectedTrip.budget)}.`,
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

  const handleAddChecklist = () => {
    if (!newChecklistItem.title || !selectedTrip) return
    const items = selectedTrip.checklist || []
    const newItem: TravelChecklistItem = {
      id: "chk-" + Date.now().toString(36),
      title: newChecklistItem.title,
      category: newChecklistItem.category,
      estimatedCost: Number(newChecklistItem.estimatedCost) || 0,
      isCompleted: false,
      notes: newChecklistItem.notes || undefined,
      referenceLinks: newChecklistItem.referenceLinks || undefined
    }
    const updatedBreakdown = { ...(selectedTrip.budgetBreakdown || {
      transport: 0, accommodation: 0, food: 0, tourism: 0, shopping: 0, emergencyFund: 0, other: 0
    }) }
    const key = newChecklistItem.category.toLowerCase()
    if (newItem.estimatedCost > 0 && (updatedBreakdown as any)[key] !== undefined) {
      (updatedBreakdown as any)[key] += newItem.estimatedCost
    }
    updateTrip(selectedTrip.id, { checklist: [...items, newItem], budgetBreakdown: updatedBreakdown })
    setNewChecklistItem({ title: "", category: "Pakaian", estimatedCost: "", notes: "", referenceLinks: "" })
  }

  const toggleChecklist = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.checklist || []
    const updated = items.map(item => 
      item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
    )
    updateTrip(selectedTrip.id, { checklist: updated })
  }

  const deleteChecklist = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.checklist || []
    const updated = items.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { checklist: updated })
  }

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
    updateTrip(selectedTrip.id, { research: [...items, newItem] })
    setNewResearchItem({
      category: "Transport", vendor: "", price: "",
      researchDate: new Date().toISOString().split("T")[0],
      referenceUrl: "", notes: "", departurePoint: "", arrivalPoint: ""
    })
  }

  const deleteResearch = (itemId: string) => {
    if (!selectedTrip) return
    const items = selectedTrip.research || []
    const updated = items.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { research: updated })
  }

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
    updateTrip(selectedTrip.id, { agenda: updatedAgenda })
    setNewAgendaItem({
      day: newAgendaItem.day, startTime: "", endTime: "", activity: "", location: "", notes: ""
    })
  }

  const handleDeleteAgendaItem = (itemId: string) => {
    if (!selectedTrip) return
    const agendaList = selectedTrip.agenda || []
    const updated = agendaList.filter(item => item.id !== itemId)
    updateTrip(selectedTrip.id, { agenda: updated })
  }

  const generateShareLink = () => {
    if (!selectedTrip) return ""
    const shareData = {
      title: selectedTrip.title,
      destination: selectedTrip.destination,
      startDate: selectedTrip.startDate,
      endDate: selectedTrip.endDate,
      budget: selectedTrip.budget,
      budgetBreakdown: selectedTrip.budgetBreakdown,
      username: currentUser.username,
      checklist: selectedTrip.checklist?.map(item => ({
        title: item.title, category: item.category, estimatedCost: item.estimatedCost,
        isCompleted: item.isCompleted, notes: item.notes
      })),
      agenda: selectedTrip.agenda?.map(item => ({
        day: item.day, startTime: item.startTime, endTime: item.endTime,
        activity: item.activity, location: item.location, notes: item.notes
      }))
    }
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`shared_trip_${selectedTrip.id}`, JSON.stringify(shareData))
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
      const shareLink = `${origin}/travel/share?id=${selectedTrip.id}&by=${currentUser.username}`
      void apiClient.post("/api/public-shares", {
        resourceType: "TRIP",
        resourceId: selectedTrip.id,
        title: selectedTrip.title,
        owner: currentUser.username || "user_nexai",
        shareUrl: shareLink,
        payload: shareData,
      })
      return shareLink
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
    const text = `Halo! Ini rencana perjalanan saya ke ${selectedTrip?.destination} (${selectedTrip?.title}). Lihat detail checklist barang, budget, dan agenda di sini:\n\n${link}`
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
  }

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
    updateTrip(selectedTrip.id, { knowledgeBase: [...items, newItem] })
    setNewKnowledgeItem({ category: "Hotel", title: "", rating: 5, notes: "" })
  }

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
    const items = [
      { title: "Sunscreen & Kacamata Hitam", category: "Lain-lain", estimatedCost: 80000, notes: "Perlindungan cuaca pantai/terik" },
      { title: "Pakaian Renang & Kaos Adem", category: "Pakaian", estimatedCost: 0, notes: "Untuk aktivitas air" },
      { title: "KTP & E-Ticket", category: "Dokumen", estimatedCost: 0, notes: "Verifikasi bandara/stasiun" },
      { title: "Charger Smartphone & Powerbank", category: "Elektronik", estimatedCost: 0, notes: "Pastikan baterai penuh saat jalan-jalan" },
      { title: "Sikat Gigi & Sabun Mandi Cair", category: "Mandi & Kosmetik", estimatedCost: 0, notes: "Perlengkapan higienis travel-size" },
      { title: "Obat Maag & Tolak Angin", category: "Obat-obatan", estimatedCost: 20000, notes: "Antisipasi sakit di jalan" }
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
    logAIFeedback(`travel_${showAIRequestModal?.type}`, aiOutput, {
      edited: aiOutputEdited,
      reason: aiRevisionReason || "Penyelarasan manual preferensi pengguna"
    })
    if (showAIRequestModal?.type === "checklist") {
      const items = selectedTrip.checklist || []
      const       formatted: TravelChecklistItem[] = aiOutputEdited.map((item: any) => ({
        id: "chk-ai-" + Math.random().toString(36).substring(2, 9),
        title: item.title,
        category: item.category,
        estimatedCost: item.estimatedCost,
        isCompleted: false,
        notes: item.notes
      }))
      updateTrip(selectedTrip.id, { checklist: [...items, ...formatted] })
      alert("Checklist AI berhasil disimpan ke rencana perjalanan Anda!")
    } else if (showAIRequestModal?.type === "budget") {
      updateTrip(selectedTrip.id, { budgetBreakdown: aiOutputEdited })
      alert("Alokasi Anggaran AI berhasil diterapkan ke rencana perjalanan Anda!")
    } else if (showAIRequestModal?.type === "itinerary") {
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

  const filteredChecklist = selectedTrip?.checklist?.filter(item => {
    if (checklistFilter === "All") return true
    return item.category === checklistFilter
  }) || []

  const allReviews = trips.filter(t => t.status === "COMPLETED" || (t.knowledgeBase && t.knowledgeBase.length > 0))

  if (!selectedTrip && trips.length === 0) {
    return <TripEmptyState />
  }

  const handleSelectTrip = (id: string, status: string) => {
    setSelectedTripId(id)
    if (status === "COMPLETED") {
      setActiveTab("review")
    } else {
      setActiveTab("overview")
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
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

      <StatsCards totalBudget={totalBudget} totalSavings={totalSavings} totalSpent={totalSpent} />

      {trips.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <TripSidebar
            sidebarTab={sidebarTab}
            setSidebarTab={setSidebarTab}
            activeTrips={activeTrips}
            upcomingTrips={upcomingTrips}
            planningTrips={planningTrips}
            historicalTrips={historicalTrips}
            selectedTripId={selectedTripId}
            onSelectTrip={handleSelectTrip}
          />

          <motion.div variants={itemVariants} className="lg:col-span-3 space-y-4">
            {selectedTrip && (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
                <TripHeader
                  selectedTrip={selectedTrip}
                  onShare={handleOpenShare}
                  onStatusChange={(id, status) => updateTrip(id, { status: status as any })}
                />

                <div className="flex border-b border-zinc-200 dark:border-zinc-850 overflow-x-auto gap-2 scrollbar-none">
                  {[
                    { id: "overview", label: "Ringkasan & Tabungan", icon: "Info" },
                    { id: "budget", label: "Budget Breakdown", icon: "Wallet" },
                    { id: "agenda", label: "Agenda Perjalanan", icon: "CalendarRange" },
                    { id: "checklist", label: "Checklist Barang", icon: "CheckSquare" },
                    { id: "research", label: "Riset Biaya", icon: "Search" },
                    { id: "review", label: "Trip Review", icon: "Award" },
                    { id: "knowledge", label: "Knowledge Base", icon: "BookOpen" }
                  ].map((tab) => {
                    const tabIcons: Record<string, React.ElementType> = { Info, Wallet, CalendarRange, CheckSquare, Search, Award, BookOpen }
                    const Icon = tabIcons[tab.icon]
                    const isCompletedTab = tab.id === "review"
                    const isDisabled = isCompletedTab && selectedTrip.status !== "COMPLETED"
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

                <div className="space-y-6 min-h-[300px]">
                  {activeTab === "overview" && (
                    <TripOverviewTab
                      selectedTrip={selectedTrip}
                      getTripProgress={getTripProgress}
                      emergencyStats={emergencyStats}
                      onOpenSaving={() => setShowSavingModal(true)}
                      onOpenExpense={() => {
                        setExpenseCategory("transport")
                        setExpenseAmount("")
                        setExpenseTitle("")
                        setShowExpenseModal(true)
                      }}
                      onTriggerItinerary={triggerAIItinerary}
                    />
                  )}

                  {activeTab === "budget" && (
                    <TripBudgetTab
                      selectedTrip={selectedTrip}
                      onUpdateBudget={(id, breakdown) => updateTrip(id, { budgetBreakdown: breakdown })}
                      onTriggerAI={triggerAIBudgetBreakdown}
                    />
                  )}

                  {activeTab === "agenda" && (
                    <TripAgendaTab
                      selectedTrip={selectedTrip}
                      newAgendaItem={newAgendaItem}
                      onNewAgendaChange={setNewAgendaItem}
                      onAddAgenda={handleAddAgendaItem}
                      onDeleteAgenda={handleDeleteAgendaItem}
                    />
                  )}

                  {activeTab === "checklist" && (
                    <TripChecklistTab
                      selectedTrip={selectedTrip}
                      newChecklistItem={newChecklistItem}
                      onNewChecklistChange={setNewChecklistItem}
                      checklistFilter={checklistFilter}
                      onFilterChange={setChecklistFilter}
                      onAddChecklist={handleAddChecklist}
                      onToggleChecklist={toggleChecklist}
                      onDeleteChecklist={deleteChecklist}
                      filteredChecklist={filteredChecklist}
                      onTriggerAI={triggerAIChecklist}
                    />
                  )}

                  {activeTab === "research" && (
                    <TripResearchTab
                      selectedTrip={selectedTrip}
                      newResearchItem={newResearchItem}
                      onNewResearchChange={setNewResearchItem}
                      onAddResearch={handleAddResearch}
                      onDeleteResearch={deleteResearch}
                    />
                  )}

                  {activeTab === "review" && selectedTrip.status === "COMPLETED" && (
                    <TripReviewTab
                      selectedTrip={selectedTrip}
                      onUpdateTrip={updateTrip}
                    />
                  )}

                  {activeTab === "knowledge" && (
                    <TripKnowledgeTab
                      selectedTrip={selectedTrip}
                      newKnowledgeItem={newKnowledgeItem}
                      onNewKnowledgeChange={setNewKnowledgeItem}
                      onAddKnowledge={handleAddKnowledge}
                    />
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

      <KnowledgeBaseDirectory allReviews={allReviews} />

      <AddTripModal
        show={showAddModal}
        onClose={() => setShowAddModal(false)}
        newTrip={newTrip}
        onNewTripChange={setNewTrip}
        onSave={handleAddTrip}
      />

      <AddSavingModal
        show={showSavingModal}
        onClose={() => setShowSavingModal(false)}
        savingAmount={savingAmount}
        onSavingAmountChange={setSavingAmount}
        savingSourceAccount={savingSourceAccount}
        onSavingSourceChange={setSavingSourceAccount}
        accounts={accounts}
        onSave={handleAddSaving}
      />

      <AddExpenseModal
        show={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        expenseTitle={expenseTitle}
        onTitleChange={setExpenseTitle}
        expenseCategory={expenseCategory}
        onCategoryChange={setExpenseCategory}
        expenseAmount={expenseAmount}
        onAmountChange={setExpenseAmount}
        onSave={handleAddExpenseClick}
      />

      <ExpenseWarningModal
        show={showExpenseWarning}
        pendingExpense={pendingExpense}
        selectedTrip={selectedTrip}
        onCancel={() => {
          setShowExpenseWarning(false)
          setPendingExpense(null)
        }}
        onConfirm={() => {
          if (pendingExpense) processAddExpense(pendingExpense.amount, pendingExpense.category, pendingExpense.title)
        }}
      />

      <AITransparencyModal
        showAIRequestModal={showAIRequestModal}
        aiOutputEdited={aiOutputEdited}
        aiRevisionReason={aiRevisionReason}
        onClose={() => setShowAIRequestModal(null)}
        onAiOutputEditedChange={setAiOutputEdited}
        onRevisionReasonChange={setAiRevisionReason}
        onSave={handleSaveAIResult}
      />

      <ShareModal
        show={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareLink={shareLink}
        whatsAppUrl={getWhatsAppShareUrl()}
      />
    </motion.div>
  )
}
