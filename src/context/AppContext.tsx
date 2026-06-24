"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { storageService } from "@/lib/storageService"
import { apiClient } from "@/lib/api-client"
import { initialLandingContent } from "@/data/landing"
import type {
  Account,
  Transaction,
  Goal,
  Holding,
  WeddingEvent,
  Trip,
  Task,
  Project,
  WishlistItem,
  ActivityLog,
  UserProfile,
  Team,
  TeamMember,
  TrustedDevice,
  LoginHistoryEntry,
  ActiveSession,
  AIAccessHistoryEntry,
  FeatureFlags,
  AIConsents,
  NotificationItem,
  FeatureStatus,
  ModuleFlags,
  SubscriptionPlan,
  AdminUser,
  PromptRegistry,
  PaymentGatewayConfig,
  SharedContent,
  ProductConfig,
  AdminActivityLog,
  Coupon,
  SurveyCampaign,
  SurveyQuestion,
  SurveyAnswer,
  SurveySubmission,
  RoadmapFeature,
  Testimonial,
  TestimonialStatus,
  TestimonialCategory,
  SocialMediaProfile,
  IdentityPreferences,
  Campaign,
  CampaignType,
  CampaignStatus,
  CampaignPriority,
  CampaignAudience,
  CampaignFrequency,
  PopupDismissStatus,
  CampaignAnalytics,
  UserCampaignInteraction,
  TestimonialParticipationStatus,
  UserTestimonialStatus,
  ReminderLog,
  LandingContent,
  Debt,
  DebtStatus,
} from "@/types"

import initialTasks from "@/data/tasks.json"
import initialProjects from "@/data/projects.json"
import initialWishlist from "@/data/wishlist.json"
import initialActivities from "@/data/activities.json"

const initialAccounts: Account[] = [
  { id: "cash-wallet", name: "Cash Dompet", type: "PHYSICAL_CASH", balance: 750000, color: "#10b981", institution: "Tunai" },
  { id: "dana", name: "DANA", type: "DIGITAL_BALANCE", balance: 2500000, institution: "DANA", color: "#0086d6" },
  { id: "gopay", name: "GoPay", type: "DIGITAL_BALANCE", balance: 500000, institution: "Gojek", color: "#00a13d" },
  { id: "ovo", name: "OVO", type: "DIGITAL_BALANCE", balance: 150000, institution: "OVO", color: "#5722b4" },
  { id: "shopeepay", name: "ShopeePay", type: "DIGITAL_BALANCE", balance: 300000, institution: "Shopee", color: "#ee4d2d" },
  { id: "seabank", name: "Seabank", type: "DIGITAL_SAVINGS", balance: 15000000, institution: "Seabank", color: "#00a650" },
  { id: "jago", name: "Jago", type: "DIGITAL_SAVINGS", balance: 5000000, institution: "Bank Jago", color: "#f97316" },
  { id: "blu", name: "Blu", type: "DIGITAL_SAVINGS", balance: 7500005, institution: "BCB Blu", color: "#1d4ed8" },
  { id: "binance", name: "Binance", type: "CRYPTO", balance: 45000000, institution: "Binance", color: "#f0b90b" },
  { id: "ibkr", name: "IBKR", type: "US_STOCK", balance: 65000000, institution: "Interactive Brokers", color: "#2563eb" },
]

const initialTransactions: Transaction[] = [
  { id: "t1", accountId: "dana", category: "Gaji", title: "Gaji Bulanan", amount: 8500000, type: "INCOME", date: "2026-06-01" },
  { id: "t2", accountId: "dana", category: "Freelance", title: "Project Website", amount: 2500000, type: "INCOME", date: "2026-06-05" },
  { id: "t3", accountId: "cash-wallet", category: "Makanan", title: "Makan Siang", amount: 35000, type: "EXPENSE", date: "2026-06-01" },
  { id: "t4", accountId: "gopay", category: "Minuman", title: "Kopi Kenangan", amount: 25000, type: "EXPENSE", date: "2026-06-02" },
  { id: "t5", accountId: "dana", category: "Transportasi", title: "Gojek ke Kantor", amount: 15000, type: "EXPENSE", date: "2026-06-02" },
  { id: "t6", accountId: "cash-wallet", category: "Rokok", title: "Surya 16", amount: 36000, type: "EXPENSE", date: "2026-06-03" },
  { id: "t7", accountId: "dana", category: "Belanja", title: "Belanja Bulanan", amount: 350000, type: "EXPENSE", date: "2026-06-04" },
  { id: "t8", accountId: "gopay", category: "Hiburan", title: "Netflix Subscription", amount: 65000, type: "EXPENSE", date: "2026-06-05" },
  { id: "t9", accountId: "dana", category: "Tagihan", title: "Listrik PLN", amount: 250000, type: "EXPENSE", date: "2026-06-06" },
  { id: "t10", accountId: "dana", category: "Internet & Pulsa", title: "IndiHome", amount: 320000, type: "EXPENSE", date: "2026-06-07" },
  { id: "t11", accountId: "cash-wallet", category: "Makanan", title: "Makan Malam", amount: 45000, type: "EXPENSE", date: "2026-06-07" },
]

const initialGoals: Goal[] = [
  { id: "g1", name: "Dana Nikah", targetAmount: 50000000, currentAmount: 18500000, deadline: "2027-12-31", icon: "heart", color: "#ec4899", category: "FINANCIAL", milestones: [{ id: "m-1", title: "Kumpul 15 Juta Pertama", completed: true }, { id: "m-2", title: "DP Gedung", completed: false }] },
  { id: "g2", name: "Dana Laptop", targetAmount: 15000000, currentAmount: 12000000, deadline: "2026-08-31", icon: "monitor", color: "#8b5cf6", category: "FINANCIAL", milestones: [{ id: "m-3", title: "Cari Rekomendasi Spek", completed: true }] },
  { id: "g3", name: "Dana Traveling", targetAmount: 10000000, currentAmount: 4500000, deadline: "2026-12-31", icon: "plane", color: "#3b82f6", category: "FINANCIAL" },
  { id: "g4", name: "Dana Motor", targetAmount: 25000000, currentAmount: 5000000, deadline: "2027-06-30", icon: "bike", color: "#f97316", category: "FINANCIAL" },
  { id: "g5", name: "Dana Darurat", targetAmount: 30000000, currentAmount: 15000000, icon: "shield", color: "#10b981", category: "FINANCIAL" },
  { id: "g6", name: "Lulus TOEFL 600", targetAmount: 100, currentAmount: 85, deadline: "2026-09-30", icon: "target", color: "#3b82f6", category: "EDUCATION" },
  { id: "g7", name: "Promosi Senior Engineer", targetAmount: 100, currentAmount: 60, deadline: "2026-12-31", icon: "shield", color: "#8b5cf6", category: "CAREER" },
  { id: "g8", name: "Launch ParkFinder v1.0", targetAmount: 100, currentAmount: 65, deadline: "2026-07-31", icon: "monitor", color: "#10b981", category: "PROJECT" },
]

const initialHoldings: Holding[] = [
  { id: "c1", symbol: "BTC", name: "Bitcoin", assetType: "CRYPTO", quantity: 0.025, averageBuyPrice: 650000000, currentPrice: 720000000, change24h: 2.4 },
  { id: "c2", symbol: "ETH", name: "Ethereum", assetType: "CRYPTO", quantity: 0.5, averageBuyPrice: 35000000, currentPrice: 38000000, change24h: -1.2 },
  { id: "s1", symbol: "AAPL", name: "Apple Inc.", assetType: "US_STOCK", quantity: 10, averageBuyPrice: 175000000, currentPrice: 198000000, change24h: 1.5 },
]

const initialWeddingEvents: WeddingEvent[] = [
  { id: "w1", personName: "Rian & Susi", eventType: "Pernikahan", eventDate: "2024-02-10", location: "Bandar Lampung", amount: 150000, accountId: "cash-wallet", notes: "Teman SMA" },
  { id: "w2", personName: "Ahmad & Dina", eventType: "Pernikahan", eventDate: "2024-05-12", location: "Metro", amount: 200000, accountId: "cash-wallet", notes: "Teman Kuliah" },
]

const initialTrips: Trip[] = [
  {
    id: "tr1",
    name: "Bandung 2026",
    budget: 3000000,
    spent: 1250000,
    savings: 3000000,
    status: "Active",
    startDate: "2026-03-10",
    endDate: "2026-03-13",
    destination: "Bandung",
    goalId: "g3",
    budgetBreakdown: {
      transport: 800000,
      accommodation: 1000000,
      food: 600000,
      tourism: 300000,
      shopping: 200000,
      emergencyFund: 100000,
      other: 0
    },
    checklist: [
      { id: "c1", name: "Jaket Tebal & Hoodie", category: "Pakaian", estimatedCost: 0, status: "Done", notes: "Cuaca Bandung cenderung dingin" },
      { id: "c2", name: "KTP & Tiket Fisik/E-Ticket", category: "Dokumen", estimatedCost: 0, status: "Done", notes: "Siapkan di handphone" },
      { id: "c3", name: "Charger HP & Powerbank 10.000mAh", category: "Elektronik", estimatedCost: 0, status: "Done" },
      { id: "c4", name: "Sikat Gigi & Sabun Mandi Cair", category: "Mandi & Kosmetik", estimatedCost: 0, status: "Done" },
      { id: "c5", name: "Obat Maag & Tolak Angin", category: "Obat-obatan", estimatedCost: 0, status: "Pending" }
    ],
    research: [
      { id: "r1", category: "Transport", vendor: "KAI Argo Parahyangan", price: 300000, researchDate: "2026-02-15", referenceUrl: "https://booking.kai.id", notes: "Eksekutif", departurePoint: "Stasiun Gambir (Jakarta)", arrivalPoint: "Stasiun Bandung" },
      { id: "r2", category: "Hotel", vendor: "Serela Cihampelas", price: 1000000, researchDate: "2026-02-16", referenceUrl: "https://traveloka.com", notes: "2 malam" }
    ],
    agenda: [
      { id: "a1_1", day: 1, startTime: "08:00", endTime: "11:00", activity: "Perjalanan Gambir ke Bandung via Argo Parahyangan", location: "Stasiun Gambir" },
      { id: "a1_2", day: 1, startTime: "11:30", endTime: "12:30", activity: "Check-in Hotel Serela Cihampelas & Istirahat", location: "Hotel Serela" },
      { id: "a1_3", day: 1, startTime: "13:00", endTime: "14:30", activity: "Makan Siang Nasi Bancakan Cihampelas", location: "Nasi Bancakan" },
      { id: "a1_4", day: 1, startTime: "16:00", endTime: "19:00", activity: "Jalan-jalan & Foto di Dago Dream Park", location: "Dago Dream Park" },
      { id: "a2_1", day: 2, startTime: "09:00", endTime: "12:30", activity: "Wisata Kawah Tangkuban Perahu", location: "Tangkuban Perahu" },
      { id: "a2_2", day: 2, startTime: "13:05", endTime: "15:00", activity: "Makan Siang di Dusun Bambu", location: "Dusun Bambu" },
      { id: "a2_3", day: 2, startTime: "16:00", endTime: "19:00", activity: "Belanja Pakaian di Factory Outlet Jalan Riau", location: "FO Riau" },
      { id: "a3_1", day: 3, startTime: "09:30", endTime: "11:00", activity: "Beli Oleh-oleh Kartika Sari Dago", location: "Kartika Sari" },
      { id: "a3_2", day: 3, startTime: "13:00", endTime: "16:15", activity: "Perjalanan Pulang ke Gambir via Kereta", location: "Stasiun Bandung" }
    ]
  },
  {
    id: "tr2",
    name: "Jakarta 2027",
    budget: 5000000,
    spent: 0,
    savings: 2000000,
    status: "Saving",
    startDate: "2027-01-15",
    endDate: "2027-01-18",
    destination: "Jakarta",
    budgetBreakdown: {
      transport: 1200000,
      accommodation: 1800000,
      food: 1000000,
      tourism: 400000,
      shopping: 300000,
      emergencyFund: 300000,
      other: 0
    },
    checklist: [
      { id: "c201", name: "Kemeja Formal & Celana Bahan", category: "Pakaian", estimatedCost: 0, status: "Pending", notes: "Untuk acara pertemuan formal" },
      { id: "c202", name: "Laptop & Mouse & Charger Laptop", category: "Elektronik", estimatedCost: 0, status: "Done" },
      { id: "c203", name: "KTP & Kartu BPJS Kesehatan", category: "Dokumen", estimatedCost: 0, status: "Done" }
    ],
    research: [
      { id: "r201", category: "Transport", vendor: "Garuda Indonesia", price: 1500000, researchDate: "2026-06-10", notes: "Terlalu mahal", departurePoint: "Bandara Juanda (Surabaya)", arrivalPoint: "Bandara Soekarno-Hatta (Tangerang)" },
      { id: "r202", category: "Transport", vendor: "Citilink", price: 1200000, researchDate: "2026-06-11", notes: "Harga terbaik", departurePoint: "Bandara Juanda (Surabaya)", arrivalPoint: "Bandara Halim Perdanakusuma (Jakarta)" }
    ],
    agenda: []
  },
  {
    id: "tr3",
    name: "Bali 2028",
    budget: 10000000,
    spent: 10000000,
    savings: 10000000,
    status: "Completed",
    startDate: "2028-06-20",
    endDate: "2028-06-25",
    destination: "Bali",
    budgetBreakdown: {
      transport: 3000000,
      accommodation: 4000000,
      food: 1500000,
      tourism: 500000,
      shopping: 500000,
      emergencyFund: 500000,
      other: 0
    },
    checklist: [
      { id: "c301", name: "Baju Pantai & Celana Pendek", category: "Pakaian", estimatedCost: 0, status: "Done" },
      { id: "c302", name: "Kamera Mirrorless & Charger", category: "Elektronik", estimatedCost: 0, status: "Done" },
      { id: "c303", name: "KTP & SIM A/C Aktif", category: "Dokumen", estimatedCost: 0, status: "Done", notes: "Untuk sewa motor/mobil" },
      { id: "c304", name: "Sunblock SPF 50 & Pelembab Kulit", category: "Mandi & Kosmetik", estimatedCost: 0, status: "Done" }
    ],
    research: [],
    review: {
      summary: "Perjalanan luar biasa di Bali! Cuaca sangat mendukung dan semua rencana berjalan lancar.",
      costEfficiency: 100,
      biggestCategory: "Accommodation",
      notes: "Sewa motor lebih efisien daripada mobil.",
      lessonsLearned: "Pesan tiket pesawat 3 bulan sebelum keberangkatan untuk harga murah."
    },
    knowledgeBase: [
      { id: "k1", category: "Hotel", title: "Seminyak Villa Bali", rating: 5, notes: "Kolam renang pribadi bersih, pelayanan bintang 5." },
      { id: "k2", category: "Food", title: "Nasi Pedas Ibu Andika", rating: 4, notes: "Pedas mantap, murah meriah, buka 24 jam." }
    ],
    agenda: []
  }
]

const initialNotifications: NotificationItem[] = [
  { id: "n-1", category: "GOAL", title: "Target Dana Laptop Tercapai 80%", description: "Sedikit lagi! Saldo Dana Laptop saat ini Rp 12.000.000 dari target Rp 15.000.000.", time: "10 m yang lalu", unread: true },
  { id: "n-2", category: "TEAM", title: "Rian Mengunggah Desain Figma Baru", description: "File 'UI_Wireframe_Mockups.fig' berhasil diunggah ke workspace Dev Team.", time: "1 jam yang lalu", unread: true },
  { id: "n-3", category: "AI", title: "Rekomendasi Keuangan Baru Tersedia", description: "NEXAI mendeteksi surplus kas Rp 2.500.000. Klik untuk melihat analisis optimalisasi tabungan.", time: "2 jam yang lalu", unread: true },
  { id: "n-4", category: "TASK", title: "Tugas Baru Ditugaskan Kepada Anda", description: "Tugas 'Desain landing page ParkFinder' ditambahkan ke backlog proyek Anda.", time: "1 hari yang lalu", unread: false },
  { id: "n-5", category: "FINANCE", title: "Tagihan Bulanan Terbayar", description: "Pengeluaran Rp 320.000 untuk 'IndiHome' berhasil didebit dari akun DANA.", time: "2 hari yang lalu", unread: false },
]

const initialAdminUsers: AdminUser[] = [
  { id: "u-1", name: "Imam Ariadi", email: "imam@example.com", username: "imam_ariadi", plan: "PRO", status: "ACTIVE", joined: "2026-06-01", startedAt: "2026-06-01", expiredAt: "2026-12-31", dailyAiQuota: 50, storageLimit: "2 GB" },
  { id: "u-2", name: "Rian", email: "rian@example.com", username: "rian", plan: "ENTERPRISE", status: "ACTIVE", joined: "2026-06-05", startedAt: "2026-06-05", expiredAt: "2029-12-31", dailyAiQuota: 9999, storageLimit: "100 GB" },
  { id: "u-3", name: "Chelsea", email: "chelsea@example.com", username: "chelsea", plan: "PRO", status: "ACTIVE", joined: "2026-06-10", startedAt: "2026-06-10", expiredAt: "2026-12-31", dailyAiQuota: 50, storageLimit: "2 GB" },
  { id: "u-4", name: "Ahmad", email: "ahmad@example.com", username: "ahmad", plan: "FREE", status: "ACTIVE", joined: "2026-06-12", startedAt: "2026-06-12", expiredAt: "2026-07-12", dailyAiQuota: 3, storageLimit: "50 MB" },
  { id: "u-5", name: "Siti", email: "siti@example.com", username: "siti", plan: "LIFETIME", status: "LIFETIME", joined: "2026-06-15", startedAt: "2026-06-15", expiredAt: "2099-12-31", dailyAiQuota: 100, storageLimit: "20 GB" },
  { id: "u-6", name: "Budi", email: "budi@example.com", username: "budi", plan: "FREE", status: "SUSPENDED", joined: "2026-06-18", startedAt: "2026-06-18", expiredAt: "2026-07-18", dailyAiQuota: 3, storageLimit: "50 MB" },
]

const initialSurveyCampaigns: SurveyCampaign[] = [
  {
    id: "camp-1",
    title: "Q3 2026 Product Feedback",
    description: "Bantu kami meningkatkan NEXAI OS dengan memberikan penilaian dan saran Anda.",
    startDate: "2026-06-01",
    endDate: "2026-09-30",
    status: "ACTIVE",
    createdAt: "2026-06-01T00:00:00.000Z",
    questions: [
      { id: "q-1", question: "Seberapa puas Anda dengan fitur Finance?", type: "rating", options: [], order: 1 },
      { id: "q-2", question: "Seberapa puas Anda dengan fitur Travel?", type: "rating", options: [], order: 2 },
      { id: "q-3", question: "Seberapa puas Anda dengan fitur Goals?", type: "rating", options: [], order: 3 },
      { id: "q-4", question: "Fitur apa yang paling sering Anda gunakan?", type: "single_choice", options: ["Finance", "Travel", "Goals", "Tasks", "Wishlist"], order: 4 },
      { id: "q-5", question: "Fitur apa yang ingin Anda tingkatkan?", type: "multiple_choice", options: ["Travel", "Goals", "Finance", "AI", "Projects"], order: 5 },
      { id: "q-6", question: "Apakah Anda akan merekomendasikan NEXAI kepada teman?", type: "yes_no", options: [], order: 6 },
      { id: "q-7", question: "Apa saran Anda untuk NEXAI?", type: "text", options: [], order: 7 },
    ],
  },
  {
    id: "camp-2",
    title: "Travel Module Experience Survey",
    description: "Bagaimana pengalaman Anda menggunakan fitur Travel Planning?",
    startDate: "2026-07-01",
    endDate: "2026-08-31",
    status: "DRAFT",
    createdAt: "2026-06-15T00:00:00.000Z",
    questions: [
      { id: "q-8", question: "Seberapa mudah menggunakan fitur Travel Budget?", type: "rating", options: [], order: 1 },
      { id: "q-9", question: "Fitur Travel apa yang paling berguna?", type: "single_choice", options: ["Budget Tracker", "Checklist", "Research", "Agenda", "Review"], order: 2 },
      { id: "q-10", question: "Apa kendala utama Anda saat merencanakan perjalanan?", type: "text", options: [], order: 3 },
    ],
  },
  {
    id: "camp-3",
    title: "AI Assistant Review",
    description: "Evaluasi kinerja asisten AI NEXAI dalam membantu produktivitas Anda.",
    startDate: "2026-06-01",
    endDate: "2026-07-31",
    status: "ACTIVE",
    createdAt: "2026-05-20T00:00:00.000Z",
    questions: [
      { id: "q-11", question: "Seberapa puas Anda dengan AI Assistant?", type: "rating", options: [], order: 1 },
      { id: "q-12", question: "Fitur AI apa yang paling sering Anda gunakan?", type: "single_choice", options: ["Task Breakdown", "Goal Roadmap", "Travel Planner", "Wishlist Planner", "Project Milestone"], order: 2 },
      { id: "q-13", question: "Apakah saran AI membantu Anda?", type: "yes_no", options: [], order: 3 },
    ],
  },
]

const initialSurveySubmissions: SurveySubmission[] = [
  {
    id: "sub-1",
    campaignId: "camp-1",
    userId: "user-1",
    userName: "Imam Ariadi",
    answers: [
      { questionId: "q-1", question: "Seberapa puas Anda dengan fitur Finance?", type: "rating", answer: "5" },
      { questionId: "q-2", question: "Seberapa puas Anda dengan fitur Travel?", type: "rating", answer: "4" },
      { questionId: "q-3", question: "Seberapa puas Anda dengan fitur Goals?", type: "rating", answer: "4" },
      { questionId: "q-4", question: "Fitur apa yang paling sering Anda gunakan?", type: "single_choice", answer: "Finance" },
      { questionId: "q-5", question: "Fitur apa yang ingin Anda tingkatkan?", type: "multiple_choice", answer: ["Travel", "AI"] },
      { questionId: "q-6", question: "Apakah Anda akan merekomendasikan NEXAI kepada teman?", type: "yes_no", answer: "yes" },
      { questionId: "q-7", question: "Apa saran Anda untuk NEXAI?", type: "text", answer: "Tambahkan fitur integrasi dengan bank lokal untuk auto-sync transaksi." },
    ],
    submittedAt: "2026-06-15T10:30:00.000Z",
    appVersion: "3.0.0",
  },
  {
    id: "sub-2",
    campaignId: "camp-3",
    userId: "user-1",
    userName: "Imam Ariadi",
    answers: [
      { questionId: "q-11", question: "Seberapa puas Anda dengan AI Assistant?", type: "rating", answer: "5" },
      { questionId: "q-12", question: "Fitur AI apa yang paling sering Anda gunakan?", type: "single_choice", answer: "Task Breakdown" },
      { questionId: "q-13", question: "Apakah saran AI membantu Anda?", type: "yes_no", answer: "yes" },
    ],
    submittedAt: "2026-06-20T14:00:00.000Z",
    appVersion: "3.0.0",
  },
]

const initialRoadmapFeatures: RoadmapFeature[] = [
  {
    id: "rf-1",
    title: "AI Chat Assistant",
    description: "Asisten obrolan AI real-time untuk menjawab pertanyaan tentang keuangan dan produktivitas.",
    status: "PROPOSED",
    votes: [
      { userId: "user-1", interest: "INTERESTED" },
      { userId: "user-2", interest: "INTERESTED" },
    ],
    createdAt: "2026-06-01T00:00:00.000Z",
  },
  {
    id: "rf-2",
    title: "Recurring Transactions",
    description: "Dukungan transaksi berulang otomatis untuk tagihan bulanan dan langganan.",
    status: "PROPOSED",
    votes: [
      { userId: "user-1", interest: "INTERESTED" },
    ],
    createdAt: "2026-06-05T00:00:00.000Z",
  },
  {
    id: "rf-3",
    title: "Trip Collaboration",
    description: "Fitur kolaborasi perencanaan perjalanan dengan teman atau keluarga secara real-time.",
    status: "PROPOSED",
    votes: [],
    createdAt: "2026-06-10T00:00:00.000Z",
  },
]

const initialTestimonials: Testimonial[] = [
  {
    id: "test-1",
    userId: "user-1",
    displayName: "Imam Ariadi",
    username: "imam_ariadi",
    avatar: "IA",
    title: "NEXAI Mengubah Cara Saya Mengelola Keuangan",
    content: "Sebelum menggunakan NEXAI, keuangan saya berantakan. Sekarang saya bisa melacak setiap pengeluaran, menabung untuk tujuan, dan bahkan berinvestasi crypto. Goals OS benar-benar membantu saya mencapai target Rp 15 juta untuk laptop baru!",
    rating: 5,
    category: "Finance",
    socialMedia: [
      { platform: "GitHub", username: "imamariadi", url: "https://github.com/imamariadi" },
      { platform: "LinkedIn", username: "Imam Ariadi", url: "https://linkedin.com/in/imamariadi" },
    ],
    identityPreferences: { showFullName: true, showUsernameOnly: false, hideSocialMedia: false, showProfilePhoto: true, allowPublicDisplay: true },
    status: "PUBLISHED",
    isFeatured: true,
    isSuccessStory: true,
    submittedAt: "2026-06-01T08:00:00.000Z",
    updatedAt: "2026-06-02T10:00:00.000Z",
    publishedAt: "2026-06-02T10:00:00.000Z",
  },
  {
    id: "test-2",
    userId: "user-2",
    displayName: "Rian Saputra",
    username: "rian",
    avatar: "R",
    title: "Travel Planning Jadi Lebih Mudah",
    content: "Fitur Travel Budget NEXAI benar-benar membantu saya merencanakan perjalanan ke Bandung tanpa overbudget. Checklist dan agenda hariannya sangat detail. Saya jadi bisa menikmati liburan tanpa khawatir soal biaya!",
    rating: 5,
    category: "Travel",
    socialMedia: [
      { platform: "Instagram", username: "riansaputra", url: "https://instagram.com/riansaputra" },
    ],
    identityPreferences: { showFullName: true, showUsernameOnly: false, hideSocialMedia: false, showProfilePhoto: true, allowPublicDisplay: true },
    status: "PUBLISHED",
    isFeatured: true,
    isSuccessStory: true,
    submittedAt: "2026-06-05T14:00:00.000Z",
    updatedAt: "2026-06-06T09:00:00.000Z",
    publishedAt: "2026-06-06T09:00:00.000Z",
  },
  {
    id: "test-3",
    userId: "user-3",
    displayName: "Chelsea",
    username: "chelsea",
    avatar: "C",
    title: "AI Assistant Membantu Saya Menyusun Skripsi",
    content: "Task breakdown dari AI NEXAI sangat membantu saya memecah skripsi menjadi tugas-tugas kecil yang mudah dikerjakan. Saya jadi lebih produktif dan tidak mudah kewalahan. Recommended banget buat mahasiswa!",
    rating: 4,
    category: "Tasks",
    identityPreferences: { showFullName: true, showUsernameOnly: false, hideSocialMedia: true, showProfilePhoto: true, allowPublicDisplay: true },
    status: "PUBLISHED",
    isFeatured: false,
    isSuccessStory: true,
    submittedAt: "2026-06-10T11:00:00.000Z",
    updatedAt: "2026-06-11T08:00:00.000Z",
    publishedAt: "2026-06-11T08:00:00.000Z",
  },
  {
    id: "test-4",
    userId: "user-4",
    displayName: "Ahmad Fauzi",
    username: "ahmad",
    avatar: "AF",
    title: "Mantap untuk Investasi Crypto",
    content: "Integrasi CoinGecko di NEXAI memudahkan saya pantau harga Bitcoin dan Ethereum. Fitur portofolio crypto-nya juga keren, bisa lihat profit loss real-time. Semoga ditambah fitur trading langsung!",
    rating: 4,
    category: "Finance",
    identityPreferences: { showFullName: false, showUsernameOnly: true, hideSocialMedia: true, showProfilePhoto: true, allowPublicDisplay: true },
    status: "UNDER_REVIEW",
    isFeatured: false,
    isSuccessStory: false,
    submittedAt: "2026-06-15T16:00:00.000Z",
    updatedAt: "2026-06-15T16:00:00.000Z",
  },
  {
    id: "test-5",
    userId: "user-5",
    displayName: "Siti Rahmawati",
    username: "siti",
    avatar: "SR",
    title: "Wishlist Planner yang Bikin Nabung Jadi Seru",
    content: "Pack dulu pake NEXAI aku rajin nabung buat beli MacBook. Fitur wishlist planner-nya ngasih tau target mingguan, jadi termotivasi terus. Alhamdulillah sekarang udah ke beli!",
    rating: 5,
    category: "Wishlist",
    identityPreferences: { showFullName: true, showUsernameOnly: false, hideSocialMedia: true, showProfilePhoto: true, allowPublicDisplay: true },
    status: "PUBLISHED",
    isFeatured: false,
    isSuccessStory: true,
    submittedAt: "2026-06-18T09:00:00.000Z",
    updatedAt: "2026-06-19T10:00:00.000Z",
    publishedAt: "2026-06-19T10:00:00.000Z",
  },
  {
    id: "test-6",
    userId: "user-6",
    displayName: "Budi Hartono",
    username: "budi",
    avatar: "BH",
    title: "Kurang Puas dengan Fitur Teams",
    content: "Fitur Teams masih perlu banyak improvement. Kolaborasi real-time-nya lambat dan kadang tidak sinkron. Tapi overall NEXAI sudah cukup membantu untuk penggunaan pribadi.",
    rating: 3,
    category: "Teams",
    identityPreferences: { showFullName: true, showUsernameOnly: false, hideSocialMedia: true, showProfilePhoto: true, allowPublicDisplay: true },
    status: "PUBLISHED",
    isFeatured: false,
    isSuccessStory: false,
    submittedAt: "2026-06-20T13:00:00.000Z",
    updatedAt: "2026-06-21T08:00:00.000Z",
    publishedAt: "2026-06-21T08:00:00.000Z",
  },
]

const initialCampaigns: Campaign[] = [
  {
    id: "camp-fb-1",
    type: "FEEDBACK",
    title: "Survey Pengembangan NEXAI Q3 2026",
    description: "Bantu kami mengembangkan NEXAI menjadi lebih baik. Masukan Anda sangat berarti untuk pengembangan fitur berikutnya.",
    status: "ACTIVE",
    priority: 1,
    audience: "ALL_USERS",
    frequency: "AFTER_3_DAYS",
    startsAt: "2026-06-20T00:00:00.000Z",
    endsAt: "2026-07-20T00:00:00.000Z",
    link: "/pengaturan?tab=feedback",
    resubmissionPolicy: undefined,
    reminderEnabled: true,
    reminderTime1: "12:00",
    reminderTime2: "21:00",
    createdAt: "2026-06-19T10:00:00.000Z",
    updatedAt: "2026-06-19T10:00:00.000Z",
  },
  {
    id: "camp-ts-1",
    type: "TESTIMONIAL",
    title: "Bagikan Pengalaman Anda dengan NEXAI",
    description: "Apakah NEXAI membantu Anda mencapai target atau mengelola aktivitas sehari-hari? Bagikan pengalaman Anda dan bantu pengguna lain mengenal NEXAI.",
    status: "ACTIVE",
    priority: 2,
    audience: "ALL_USERS",
    frequency: "AFTER_7_DAYS",
    startsAt: "2026-06-21T00:00:00.000Z",
    endsAt: "2026-07-21T00:00:00.000Z",
    link: "/testimoni",
    resubmissionPolicy: undefined,
    reminderEnabled: true,
    reminderTime1: "12:00",
    reminderTime2: "21:00",
    createdAt: "2026-06-20T10:00:00.000Z",
    updatedAt: "2026-06-20T10:00:00.000Z",
  },
  {
    id: "camp-rv-1",
    type: "ROADMAP_VOTING",
    title: "Vote Fitur NEXAI Selanjutnya",
    description: "Pilih fitur apa yang ingin Anda lihat di NEXAI selanjutnya. Suara Anda menentukan prioritas pengembangan kami.",
    status: "SCHEDULED",
    priority: 3,
    audience: "ACTIVE_USERS",
    frequency: "IMMEDIATELY",
    startsAt: "2026-07-01T00:00:00.000Z",
    endsAt: "2026-07-30T00:00:00.000Z",
    link: "/pengaturan?tab=feedback",
    resubmissionPolicy: undefined,
    reminderEnabled: false,
    reminderTime1: "12:00",
    reminderTime2: "21:00",
    createdAt: "2026-06-20T10:00:00.000Z",
    updatedAt: "2026-06-20T10:00:00.000Z",
  },
]

const initialCampaignAnalytics: CampaignAnalytics[] = [
  { campaignId: "camp-fb-1", views: 120, started: 87, completed: 74, remindLater: 15, dismissed: 8, reminderSent: 45, reminderViewed: 30, reminderClicked: 18 },
  { campaignId: "camp-ts-1", views: 95, started: 52, completed: 31, remindLater: 12, dismissed: 6, reminderSent: 28, reminderViewed: 20, reminderClicked: 12 },
  { campaignId: "camp-rv-1", views: 0, started: 0, completed: 0, remindLater: 0, dismissed: 0, reminderSent: 0, reminderViewed: 0, reminderClicked: 0 },
]

const initialModuleFlags: ModuleFlags = {
  goals: "ENABLED",
  travel: "ENABLED",
  wishlist: "ENABLED",
  teams: "ENABLED",
  aiFeatures: "ENABLED",
  billing: "ENABLED",
  notifications: "ENABLED",
  publicSharing: "ENABLED",
  activityFeed: "ENABLED",
  socialModule: "ENABLED",
  feedback: "ENABLED",
  testimonials: "ENABLED",
}

const initialProductConfig: ProductConfig = {
  maintenanceMode: false,
  registrationEnabled: true,
  billingEnabled: true,
  aiEnabled: true,
  publicSharingEnabled: true,
  teamsEnabled: true,
  travelEnabled: true,
  goalsEnabled: true,
  aiGeminiEndpoint: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash",
  aiGeminiKey: "AIzaSy••••••••••••••••••••••••••••••••••••",
  aiDeepseekEndpoint: "https://api.deepseek.com/v1/chat/completions",
  aiDeepseekKey: "sk-ds••••••••••••••••••••••••••••••••",
  aiGrokEndpoint: "https://api.x.ai/v1/chat/completions",
  aiGrokKey: "xai-••••••••••••••••••••••••••••••••",
  apiCoinGeckoKey: "",
  apiCoinGeckoEndpoint: "https://api.coingecko.com/api/v3",
  apiExchangeRateKey: "",
  apiExchangeRateEndpoint: "https://v6.exchangerate-api.com/v6",
  apiFinnhubKey: "",
  apiFinnhubEndpoint: "https://finnhub.io/api/v1",
  apiMetalsKey: "",
  apiMetalsEndpoint: "https://metals-api.com/api",
}

const initialPromptRegistry: PromptRegistry = {
  goalRoadmap: "Analisis tujuan [GOAL_NAME] dalam kategori [CATEGORY]. Buatlah rencana jalan raya (roadmap) taktis yang mencakup fase-fase realistis beserta daftar tonggak pencapaian (milestone) dan tugas-tugas konkret untuk setiap fase.",
  taskBreakdown: "Pecahlah tugas utama \"[TASK_TITLE]\" dengan deskripsi \"[TASK_DESC]\" menjadi daftar sub-tugas yang terperinci, terstruktur, dan siap dikerjakan oleh tim pengembang. Berikan prioritas pada setiap sub-tugas.",
  travelPlanner: "Rancang rencana perjalanan komprehensif ke [DESTINATION] dari tanggal [START_DATE] hingga [END_DATE]. Hasilkan daftar barang bawaan wajib berdasarkan kategori, alokasi anggaran, dan agenda harian yang detail.",
  wishlistPlanner: "Buat analisis keuangan untuk item impian \"[ITEM_NAME]\" seharga [ITEM_PRICE]. Hitung rencana menabung mingguan yang direkomendasikan dan durasi minggu yang dibutuhkan agar target dana tercapai secara efisien.",
  projectMilestone: "Rancang fase-fase siklus hidup proyek (project lifecycle) untuk \"[PROJECT_NAME]\". Berikan prioritas, status default, serta estimasi tenggat waktu untuk milestone di setiap fasenya."
}

const initialSharedContents: SharedContent[] = [
  { id: "s-1", type: "GOAL", title: "Dana Nikah Rian & Susi", owner: "Rian", sharedAt: "2026-06-10", views: 242, status: "VISIBLE" },
  { id: "s-2", type: "TRIP", title: "Rencana Liburan Bandung 2026", owner: "Imam Ariadi", sharedAt: "2026-06-12", views: 589, status: "VISIBLE" },
  { id: "s-3", type: "GOAL", title: "Launch ParkFinder v1.0 MVP", owner: "Dev Team", sharedAt: "2026-06-15", views: 1205, status: "VISIBLE" },
]

const initialPaymentGatewayConfig: PaymentGatewayConfig = {
  stripe: "OFF",
  midtrans: "ACTIVE",
  xendit: "OFF",
}

const initialAdminActivityLogs: AdminActivityLog[] = [
  { id: "alog-1", action: "System Initialization", details: "NEXAI OS Admin Console v3.0 initialized.", timestamp: "2026-06-21 08:00" },
  { id: "alog-2", action: "Feature Flag Update", details: "Modul Teams diatur ke status ENABLED.", timestamp: "2026-06-21 08:05" },
]

const initialAIFeedbackLogs: AIFeedbackLog[] = [
  {
    id: "fb-seed-1",
    timestamp: "2026-06-21T08:15:00.000Z",
    promptType: "taskBreakdown",
    originalOutput: {
      subtasks: [
        { title: "Setup Next.js project structure", priority: "HIGH" },
        { title: "Design database schemas using Prisma", priority: "HIGH" },
        { title: "Implement Auth routes", priority: "MEDIUM" },
        { title: "Create front-end components for login/register", priority: "MEDIUM" }
      ]
    },
    revisedOutput: {
      subtasks: [
        { title: "Setup Next.js project structure with TypeScript and ESLint", priority: "HIGH" },
        { title: "Design database schemas using Prisma and migrate to PostgreSQL", priority: "HIGH" },
        { title: "Implement Auth routes using NextAuth.js JWT token", priority: "HIGH" },
        { title: "Create front-end components for login/register with validation", priority: "MEDIUM" },
        { title: "Write unit tests for Auth service and middleware", priority: "MEDIUM" },
        { title: "Configure Docker container for local testing environment", priority: "LOW" }
      ]
    }
  },
  {
    id: "fb-seed-2",
    timestamp: "2026-06-21T10:30:00.000Z",
    promptType: "goalRoadmap",
    originalOutput: {
      milestones: [
        { phase: "Fase 1: Perencanaan Keuangan", targetAmount: 20000000 },
        { phase: "Fase 2: Pembukaan Rekening Reksa Dana", targetAmount: 50000000 },
        { phase: "Fase 3: Investasi Saham Blue Chip", targetAmount: 100000000 }
      ]
    },
    revisedOutput: {
      milestones: [
        { phase: "Fase 1: Emergency Fund Setup (6x Pengeluaran Bulanan)", targetAmount: 30000000 },
        { phase: "Fase 2: Diversifikasi Portofolio SBN & Reksa Dana Pasar Uang", targetAmount: 60000000 },
        { phase: "Fase 3: Akumulasi Saham Dividen Blue Chip (Konsisten DCA)", targetAmount: 120000000 },
        { phase: "Fase 4: Review Portofolio Kuartalan & Rebalancing Aset", targetAmount: 150000000 }
      ]
    }
  },
  {
    id: "fb-seed-3",
    timestamp: "2026-06-21T14:45:00.000Z",
    promptType: "travelPlanner",
    originalOutput: {
      destination: "Jepang (Tokyo & Kyoto)",
      duration: "7 Hari",
      budgetAllocation: { accomodation: "50%", transport: "30%", culinary: "20%" },
      packingList: ["Paspor", "Baju Hangat", "Kamera", "Adapter Listrik"]
    },
    revisedOutput: {
      destination: "Jepang (Tokyo, Kyoto, Osaka)",
      duration: "10 Hari",
      budgetAllocation: { accomodation: "40%", transport: "25%", culinary: "25%", souvenir: "10%" },
      packingList: ["Paspor & JR Pass Ticket", "Baju Hangat Layering", "Universal Adapter Plug", "SIM Card Jepang / Pocket Wi-Fi", "Aplikasi Navigasi HyperDia"]
    }
  },
  {
    id: "fb-seed-4",
    timestamp: "2026-06-22T02:00:00.000Z",
    promptType: "wishlistPlanner",
    originalOutput: {
      itemName: "MacBook Pro M4 Max",
      price: 45000000,
      savingStrategy: "Simpan Rp1.500.000/minggu selama 30 minggu."
    },
    revisedOutput: {
      itemName: "MacBook Pro M4 Max",
      price: 45000000,
      savingStrategy: "Simpan Rp1.500.000/minggu secara konsisten. Gunakan cashback kartu kredit, jual MacBook lama seharga Rp12.000.000 sebagai tambahan dana awal. Mengurangi durasi menabung menjadi 22 minggu."
    }
  },
  {
    id: "fb-seed-5",
    timestamp: "2026-06-22T05:10:00.000Z",
    promptType: "projectMilestone",
    originalOutput: {
      milestones: [
        { name: "Finalisasi Requirements", priority: "HIGH" },
        { name: "Coding Feature Core", priority: "HIGH" },
        { name: "QA & Deployment", priority: "MEDIUM" }
      ]
    },
    revisedOutput: {
      milestones: [
        { name: "Finalisasi Requirements & UX Mockup", priority: "HIGH" },
        { name: "Coding Feature Core (Sprint 1-3)", priority: "HIGH" },
        { name: "Internal Alpha Testing & Bugfixing", priority: "HIGH" },
        { name: "Public Beta Release (Limiter Access)", priority: "MEDIUM" },
        { name: "QA Sign-off & Production Deployment", priority: "HIGH" }
      ]
    }
  }
]

export interface AIFeedbackLog {
  id: string;
  timestamp: string;
  promptType: string;
  originalOutput: unknown;
  revisedOutput: unknown;
}

interface AppContextType {
  accounts: Account[]
  transactions: Transaction[]
  goals: Goal[]
  holdings: Holding[]
  weddingEvents: WeddingEvent[]
  trips: Trip[]
  tasks: Task[]
  projects: Project[]
  wishlist: WishlistItem[]
  activities: ActivityLog[]

  // NEXAI v2.2 States
  isLoggedIn: boolean
  isUnlocked: boolean
  currentUser: UserProfile
  teams: Team[]
  featureFlags: FeatureFlags
  aiConsents: AIConsents
  trustedDevices: TrustedDevice[]
  loginHistory: LoginHistoryEntry[]
  activeSessions: ActiveSession[]
  aiAccessHistory: AIAccessHistoryEntry[]
  
  // v2.2 Notification states
  notifications: NotificationItem[]
  unreadCount: number
  aiFeedbackLogs: AIFeedbackLog[]

  addTransaction: (t: Transaction) => Promise<void>
  updateTransaction: (transactionId: string, updates: Partial<Transaction>) => Promise<void>
  deleteTransaction: (transactionId: string) => Promise<void>
  updateAccountBalance: (accountId: string, newBalance: number) => Promise<void>
  addAccount: (a: Account) => Promise<void>
  updateAccount: (accountId: string, updates: Partial<Account>) => Promise<void>
  deleteAccount: (accountId: string) => Promise<void>

  addGoal: (g: Goal) => Promise<void>
  addGoalProgress: (goalId: string, amount: number) => Promise<void>
  addGoalMilestone: (goalId: string, title: string) => Promise<void>
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>
  updateGoal: (goalId: string, updatedGoal: Partial<Goal>) => Promise<void>
  deleteGoal: (goalId: string) => Promise<void>

  addHolding: (h: Holding) => Promise<void>
  updateHolding: (holdingId: string, updates: Partial<Holding>) => Promise<void>
  deleteHolding: (holdingId: string) => Promise<void>

  addWeddingEvent: (w: WeddingEvent) => void

  addTrip: (t: Trip) => Promise<void>
  addTripExpense: (tripId: string, amount: number) => Promise<void>
  
  // v2.2 Travel Savings
  addTripSaving: (tripId: string, amount: number, sourceAccountId: string) => Promise<void>
  setTripStatus: (tripId: string, status: Trip["status"]) => Promise<void>
  updateTrip: (tripId: string, updatedTrip: Partial<Trip>) => Promise<void>
  deleteTrip: (tripId: string) => Promise<void>

  addTask: (task: Task) => Promise<void>
  updateTaskStatus: (taskId: string, newStatus: Task["status"]) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  
  // v2.2 Task CRUD expansions
  updateTask: (taskId: string, updatedTask: Partial<Task>) => Promise<void>
  duplicateTask: (taskId: string) => void
  convertTaskToProject: (taskId: string) => void

  addProject: (project: Project) => Promise<void>
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (projectId: string) => Promise<void>
  updateProjectProgress: (projectId: string, progress: number) => Promise<void>

  addWishlist: (item: WishlistItem) => Promise<void>
  updateWishlist: (wishlistId: string, updates: Partial<WishlistItem>) => Promise<void>
  toggleWishlistPurchased: (wishlistId: string) => void
  deleteWishlist: (wishlistId: string) => Promise<void>

  addActivityLog: (log: ActivityLog) => void

  customPin: string
  setCustomPin: (pin: string) => void

  // NEXAI v2.2 Actions
  login: (role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => void
  loginUser: (email: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  registerUser: (email: string, username: string, password: string) => Promise<{ success: boolean; error?: string; data?: any }>
  logout: () => Promise<void>
  lockScreen: () => void
  unlockScreen: () => void
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string; data?: any }>
  updateSettings: (data: any) => Promise<{ success: boolean; error?: string; data?: any }>
  updatePrivacy: (data: any) => Promise<{ success: boolean; error?: string; data?: any }>
  setFeatureFlag: (flag: keyof FeatureFlags, val: boolean) => void
  setAIConsent: (consent: keyof AIConsents, val: boolean) => void
  addTeam: (team: Team) => Promise<void>
  updateTeam: (teamId: string, updates: Partial<Team>) => Promise<void>
  deleteTeam: (teamId: string) => Promise<void>
  addTeamMember: (teamId: string, member: TeamMember) => Promise<void>
  removeTeamMember: (teamId: string, userId: string) => Promise<void>
  
  // v2.2 Notification actions
  markAllNotificationsAsRead: () => Promise<void>
  toggleNotificationRead: (id: string) => Promise<void>
  deleteNotification: (id: string) => Promise<void>
  addNotification: (n: NotificationItem) => Promise<void>
  
  // v2.2 AI Dataset action
  logAIFeedback: (promptType: string, originalOutput: unknown, revisedOutput: unknown) => void

  // NEXAI Admin v3.0 States
  adminUsers: AdminUser[]
  moduleFlags: ModuleFlags
  productConfig: ProductConfig
  promptRegistry: PromptRegistry
  sharedContents: SharedContent[]
  paymentGatewayConfig: PaymentGatewayConfig
  adminActivityLogs: AdminActivityLog[]
  aiUsage: { date: string; used: number; limit: number }
  aiQuotaModal: { show: boolean; used: number; limit: number; plan: string } | null
  coupons: Coupon[]

  // NEXAI Admin v3.0 Actions
  setModuleFlag: (flag: keyof ModuleFlags, val: FeatureStatus) => void
  updateProductConfig: (updates: Partial<ProductConfig>) => void
  updateAdminUser: (userId: string, updates: Partial<AdminUser>) => void
  addAdminUser: (user: AdminUser) => void
  updatePrompt: (key: keyof PromptRegistry, val: string) => void
  updateSharedContentStatus: (id: string, status: SharedContent["status"]) => void
  updatePaymentGatewayConfig: (gateway: keyof PaymentGatewayConfig, status: PaymentGatewayConfig[keyof PaymentGatewayConfig]) => void
  addAdminActivityLog: (action: string, details: string) => void
  verifyAIQuota: (featureName: string) => boolean
  incrementAIUsage: (featureName: string) => void
  setAIQuotaModal: (val: { show: boolean; used: number; limit: number; plan: string } | null) => void
  addCoupon: (coupon: Coupon) => void
  deleteCoupon: (code: string) => void

  // NEXAI v3.2 Feedback System
  surveyCampaigns: SurveyCampaign[]
  surveySubmissions: SurveySubmission[]
  roadmapFeatures: RoadmapFeature[]
  addFeedback: (feedback: any) => Promise<void>
  addSurveyCampaign: (campaign: SurveyCampaign) => Promise<void>
  updateSurveyCampaign: (campaignId: string, updates: Partial<SurveyCampaign>) => Promise<void>
  deleteSurveyCampaign: (campaignId: string) => Promise<void>
  addSurveyQuestion: (campaignId: string, question: SurveyQuestion) => Promise<void>
  updateSurveyQuestion: (campaignId: string, questionId: string, updates: Partial<SurveyQuestion>) => Promise<void>
  deleteSurveyQuestion: (campaignId: string, questionId: string) => Promise<void>
  reorderSurveyQuestions: (campaignId: string, questions: SurveyQuestion[]) => Promise<void>
  submitSurvey: (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => Promise<SurveySubmission>
  deleteSurveySubmission: (submissionId: string) => Promise<void>
  addRoadmapFeature: (feature: RoadmapFeature) => Promise<void>
  updateRoadmapFeature: (featureId: string, updates: Partial<RoadmapFeature>) => Promise<void>
  deleteRoadmapFeature: (featureId: string) => Promise<void>
  castRoadmapVote: (featureId: string, userId: string, interest: "INTERESTED" | "NOT_INTERESTED") => Promise<void>

  // NEXAI v3.3 Testimonial System
  testimonials: Testimonial[]
  addTestimonial: (testimonial: Testimonial) => Promise<void>
  updateTestimonialStatus: (testimonialId: string, status: TestimonialStatus) => Promise<void>
  updateTestimonial: (testimonialId: string, updates: Partial<Testimonial>) => Promise<void>
  deleteTestimonial: (testimonialId: string) => Promise<void>
  getActiveTestimonial: (userId: string) => Testimonial | undefined

  // NEXAI v3.4 Campaign Engagement System
  campaigns: Campaign[]
  campaignAnalytics: CampaignAnalytics[]
  userCampaignInteractions: UserCampaignInteraction[]
  addCampaign: (campaign: Campaign) => Promise<void>
  updateCampaign: (campaignId: string, updates: Partial<Campaign>) => Promise<void>
  deleteCampaign: (campaignId: string) => Promise<void>
  logCampaignView: (campaignId: string) => void
  logCampaignStarted: (campaignId: string) => void
  logCampaignCompleted: (campaignId: string) => void
  setUserCampaignInteraction: (campaignId: string, userId: string, status: PopupDismissStatus) => void
  getActiveCampaigns: () => Campaign[]
  getNextCampaignForUser: (userId: string) => Campaign | null
  hasUserSubmittedForCampaign: (campaign: Campaign, userId: string) => boolean
  campaignTypePriority: Record<CampaignType, number>

  // NEXAI v3.4.1 Testimonial Participation Tracking
  userTestimonialStatuses: UserTestimonialStatus[]
  getUserTestimonialStatus: (userId: string) => TestimonialParticipationStatus
  resubmitTestimonial: (testimonialId: string, updates: Partial<Testimonial>) => Promise<void>
  isUserEligibleForCampaign: (campaign: Campaign, userId: string) => boolean

  // NEXAI v3.4.2 Scheduled Reminder
  reminderLogs: ReminderLog[]
  logReminderAction: (campaignId: string, userId: string, action: ReminderLog["action"]) => Promise<void>

  // NEXAI v4.1 Landing Content
  landingContent: LandingContent
  updateLandingContent: (updates: Partial<LandingContent>) => void
  updateLandingHero: (hero: LandingContent["hero"]) => void
  updateLandingFeature: (featureId: string, updates: Partial<LandingContent["features"][0]>) => void
  addLandingFeature: (feature: LandingContent["features"][0]) => void
  deleteLandingFeature: (featureId: string) => void
  updateLandingPhilosophy: (philosophyId: string, updates: Partial<LandingContent["philosophies"][0]>) => void
  updateLandingDeveloper: (developer: LandingContent["developer"]) => void
  updateLandingDownload: (download: LandingContent["download"]) => void
  updateLandingContact: (contact: LandingContent["contact"]) => void
  updateLandingFAQ: (faqId: string, updates: Partial<LandingContent["faqs"][0]>) => void
  addLandingFAQ: (faq: LandingContent["faqs"][0]) => void
  deleteLandingFAQ: (faqId: string) => void

  // NEXAI v4.2 Hutang Piutang
  debts: Debt[]
  addDebt: (d: Debt) => Promise<void>
  updateDebt: (id: string, updates: Partial<Debt>) => Promise<void>
  deleteDebt: (id: string) => Promise<void>
  payDebt: (id: string, paymentAmount: number) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts)
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [goals, setGoals] = useState<Goal[]>(initialGoals)
  const [holdings, setHoldings] = useState<Holding[]>(initialHoldings)
  const [weddingEvents, setWeddingEvents] = useState<WeddingEvent[]>(initialWeddingEvents)
  const [trips, setTrips] = useState<Trip[]>(initialTrips)
  const [tasks, setTasks] = useState<Task[]>(initialTasks as Task[])
  const [projects, setProjects] = useState<Project[]>(initialProjects as Project[])
  const [wishlist, setWishlist] = useState<WishlistItem[]>(initialWishlist as WishlistItem[])
  const [activities, setActivities] = useState<ActivityLog[]>(initialActivities as ActivityLog[])

  // NEXAI v2.2 states
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [customPin, setCustomPin] = useState("1234")
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    name: "Imam Ariadi",
    email: "imam@example.com",
    username: "imam_ariadi",
    bio: "Tech Enthusiast & Software Engineer. Misi hidup saya adalah menyederhanakan pelacakan keuangan dan produktivitas.",
    avatar: "IA",
    plan: "Pro",
  })
  const [teams, setTeams] = useState<Team[]>([
    {
      id: "team-1",
      name: "Dev Team",
      description: "Tim inti pengembangan sistem kecerdasan NEXAI OS.",
      members: [
        { id: "m-1", name: "Imam Ariadi", avatar: "IA", role: "Owner" },
        { id: "m-2", name: "Rian", avatar: "R", role: "Admin" },
        { id: "m-3", name: "Chelsea", avatar: "C", role: "Member" },
      ],
      projects: ["prj-1", "prj-2"],
      tasks: ["tsk-1", "tsk-2"],
    },
  ])
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>({
    ENABLE_BILLING: true,
    ENABLE_PAYMENT_GATEWAY: true,
    ENABLE_PREMIUM_FEATURES: true,
    ENABLE_TEAMS: true,
    ENABLE_AI_PREMIUM: true,
  })
  const [aiConsents, setAiConsents] = useState<AIConsents>({
    analyzeData: true,
    analyzeFinance: true,
    analyzeGoals: true,
    analyzeTasks: true,
    analyzeWishlist: true,
  })
  const [trustedDevices] = useState<TrustedDevice[]>([
    { id: "dev-1", deviceName: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", lastActive: "Aktif Sekarang", isCurrent: true },
    { id: "dev-2", deviceName: "iPhone 15 Pro (App)", location: "Jakarta, Indonesia", lastActive: "2 jam yang lalu", isCurrent: false },
  ])
  const [loginHistory] = useState<LoginHistoryEntry[]>([
    { id: "log-1", timestamp: "2026-06-21 08:30:15", ipAddress: "192.168.1.50", location: "Bandar Lampung", device: "Chrome / Windows", status: "Success" },
    { id: "log-2", timestamp: "2026-06-20 19:45:12", ipAddress: "114.124.180.20", location: "Jakarta", device: "Safari / iOS", status: "Success" },
  ])
  const [activeSessions] = useState<ActiveSession[]>([
    { id: "sess-1", device: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", ipAddress: "192.168.1.50", startedAt: "2026-06-21 08:30" },
    { id: "sess-2", device: "iPhone 15 Pro", location: "Jakarta, Indonesia", ipAddress: "114.124.180.20", startedAt: "2026-06-21 09:15" },
  ])
  const [aiAccessHistory, setAiAccessHistory] = useState<AIAccessHistoryEntry[]>([
    { id: "ai-1", timestamp: "2026-06-21 10:45", action: "Financial Goal Analysis", accessedData: ["Goals", "Financial Records"] },
    { id: "ai-2", timestamp: "2026-06-20 14:20", action: "Task Breakdown generation", accessedData: ["Tasks", "Projects"] },
  ])
  
  // v2.2 states
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [aiFeedbackLogs, setAiFeedbackLogs] = useState<AIFeedbackLog[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_ai_feedback_logs")
      if (saved) return JSON.parse(saved)
    }
    return initialAIFeedbackLogs
  })

  // NEXAI Admin v3.0 States
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_admin_users")
      if (saved) return JSON.parse(saved)
    }
    return initialAdminUsers
  })
  
  const [moduleFlags, setModuleFlags] = useState<ModuleFlags>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_module_flags")
      if (saved) return JSON.parse(saved)
    }
    return initialModuleFlags
  })

  const [productConfig, setProductConfig] = useState<ProductConfig>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_product_config")
      if (saved) return JSON.parse(saved)
    }
    return initialProductConfig
  })

  const [promptRegistry, setPromptRegistry] = useState<PromptRegistry>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_prompt_registry")
      if (saved) return JSON.parse(saved)
    }
    return initialPromptRegistry
  })

  const [sharedContents, setSharedContents] = useState<SharedContent[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_shared_contents")
      if (saved) return JSON.parse(saved)
    }
    return initialSharedContents
  })

  const [paymentGatewayConfig, setPaymentGatewayConfig] = useState<PaymentGatewayConfig>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_payment_gateway_config")
      if (saved) return JSON.parse(saved)
    }
    return initialPaymentGatewayConfig
  })

  const [adminActivityLogs, setAdminActivityLogs] = useState<AdminActivityLog[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_admin_activity_logs")
      if (saved) return JSON.parse(saved)
    }
    return initialAdminActivityLogs
  })

  const [aiUsage, setAiUsage] = useState<{ date: string; used: number; limit: number }>(() => {
    const today = new Date().toISOString().split("T")[0]
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_ai_usage")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.date === today) return parsed
      }
    }
    return { date: today, used: 0, limit: 3 }
  })

  const [aiQuotaModal, setAIQuotaModal] = useState<{ show: boolean; used: number; limit: number; plan: string } | null>(null)

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_coupons")
      if (saved) return JSON.parse(saved)
    }
    return [
      { code: "NEXAI50", discountPercent: 50, expiryDate: "2026-12-31", usageCount: 24, status: "ACTIVE" },
      { code: "FREEBETA", discountPercent: 100, expiryDate: "2026-08-31", usageCount: 156, status: "ACTIVE" },
    ]
  })

  // NEXAI v3.2 Feedback System States
  const [surveyCampaigns, setSurveyCampaigns] = useState<SurveyCampaign[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_survey_campaigns")
      if (saved) return JSON.parse(saved)
    }
    return initialSurveyCampaigns
  })

  const [surveySubmissions, setSurveySubmissions] = useState<SurveySubmission[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_survey_submissions")
      if (saved) return JSON.parse(saved)
    }
    return initialSurveySubmissions
  })

  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_testimonials")
      if (saved) return JSON.parse(saved)
    }
    return initialTestimonials
  })

  const [roadmapFeatures, setRoadmapFeatures] = useState<RoadmapFeature[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_roadmap_features")
      if (saved) return JSON.parse(saved)
    }
    return initialRoadmapFeatures
  })

  // NEXAI v3.4 Campaign Engagement System States
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_campaigns")
      if (saved) return JSON.parse(saved)
    }
    return initialCampaigns
  })

  const [campaignAnalytics, setCampaignAnalytics] = useState<CampaignAnalytics[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_campaign_analytics")
      if (saved) return JSON.parse(saved)
    }
    return initialCampaignAnalytics
  })

  const [userCampaignInteractions, setUserCampaignInteractions] = useState<UserCampaignInteraction[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_user_campaign_interactions")
      if (saved) return JSON.parse(saved)
    }
    return []
  })

  // NEXAI v3.4.1 Testimonial Participation Tracking
  const [userTestimonialStatuses, setUserTestimonialStatuses] = useState<UserTestimonialStatus[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_user_testimonial_statuses")
      if (saved) return JSON.parse(saved)
    }
    return []
  })

  // NEXAI v3.4.2 Reminder Logs
  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_reminder_logs")
      if (saved) return JSON.parse(saved)
    }
    return []
  })

  // NEXAI v4.1 Landing Content
  const [landingContent, setLandingContent] = useState<LandingContent>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_landing_content")
      if (saved) return JSON.parse(saved)
    }
    return initialLandingContent
  })

  // NEXAI v4.2 Hutang Piutang
  const [debts, setDebts] = useState<Debt[]>(() => {
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_debts")
      if (saved) return JSON.parse(saved)
    }
    return [] as Debt[]
  })

  const addDebt = async (d: Debt) => {
    const res = await apiClient.post<Debt>('/api/debts', d)
    if (res.success && res.data) {
      setDebts((prev) => [res.data!, ...prev])
    } else {
      setDebts((prev) => [d, ...prev])
    }
  }

  const deleteDebt = async (id: string) => {
    const res = await apiClient.delete(`/api/debts/${id}`)
    if (res.success) {
      setDebts((prev) => prev.filter((d) => d.id !== id))
    } else {
      setDebts((prev) => prev.filter((d) => d.id !== id))
    }
  }

  const updateDebt = async (id: string, updates: Partial<Debt>) => {
    const res = await apiClient.put<Debt>(`/api/debts/${id}`, updates)
    if (res.success && res.data) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data! : d)))
    } else {
      setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)))
    }
  }

  const payDebt = async (id: string, paymentAmount: number) => {
    const res = await apiClient.put<Debt>(`/api/debts/${id}/pay`, { paymentAmount })
    if (res.success && res.data) {
      setDebts((prev) => prev.map((d) => (d.id === id ? res.data! : d)))
    } else {
      setDebts((prev) =>
        prev.map((d) => {
          if (d.id !== id) return d
          const newRemaining = Math.max(0, d.remainingAmount - paymentAmount)
          const isFullyPaid = newRemaining === 0
          return {
            ...d,
            remainingAmount: newRemaining,
            status: (isFullyPaid ? "PAID" : "ACTIVE") as DebtStatus,
            paidDate: isFullyPaid ? new Date().toISOString().split("T")[0] : d.paidDate,
          }
        })
      )
    }
  }

  useEffect(() => {
    storageService.setItem("nexai_debts", JSON.stringify(debts))
  }, [debts])

  const updateLandingContent = (updates: Partial<LandingContent>) => {
    setLandingContent((prev) => ({ ...prev, ...updates }))
  }

  const updateLandingHero = (hero: LandingContent["hero"]) => {
    setLandingContent((prev) => ({ ...prev, hero }))
  }

  const updateLandingFeature = (featureId: string, updates: Partial<LandingContent["features"][0]>) => {
    setLandingContent((prev) => ({
      ...prev,
      features: prev.features.map((f) => (f.id === featureId ? { ...f, ...updates } : f)),
    }))
  }

  const addLandingFeature = (feature: LandingContent["features"][0]) => {
    setLandingContent((prev) => ({ ...prev, features: [...prev.features, feature] }))
  }

  const deleteLandingFeature = (featureId: string) => {
    setLandingContent((prev) => ({
      ...prev,
      features: prev.features.filter((f) => f.id !== featureId),
    }))
  }

  const updateLandingPhilosophy = (philosophyId: string, updates: Partial<LandingContent["philosophies"][0]>) => {
    setLandingContent((prev) => ({
      ...prev,
      philosophies: prev.philosophies.map((p) => (p.id === philosophyId ? { ...p, ...updates } : p)),
    }))
  }

  const updateLandingDeveloper = (developer: LandingContent["developer"]) => {
    setLandingContent((prev) => ({ ...prev, developer }))
  }

  const updateLandingDownload = (download: LandingContent["download"]) => {
    setLandingContent((prev) => ({ ...prev, download }))
  }

  const updateLandingContact = (contact: LandingContent["contact"]) => {
    setLandingContent((prev) => ({ ...prev, contact }))
  }

  const updateLandingFAQ = (faqId: string, updates: Partial<LandingContent["faqs"][0]>) => {
    setLandingContent((prev) => ({
      ...prev,
      faqs: prev.faqs.map((q) => (q.id === faqId ? { ...q, ...updates } : q)),
    }))
  }

  const addLandingFAQ = (faq: LandingContent["faqs"][0]) => {
    setLandingContent((prev) => ({ ...prev, faqs: [...prev.faqs, faq] }))
  }

  const deleteLandingFAQ = (faqId: string) => {
    setLandingContent((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((q) => q.id !== faqId),
    }))
  }

  // Synchronize to localStorage
  useEffect(() => {
    storageService.setItem("nexai_admin_users", JSON.stringify(adminUsers))
  }, [adminUsers])

  useEffect(() => {
    storageService.setItem("nexai_module_flags", JSON.stringify(moduleFlags))
  }, [moduleFlags])

  useEffect(() => {
    storageService.setItem("nexai_product_config", JSON.stringify(productConfig))
  }, [productConfig])

  useEffect(() => {
    storageService.setItem("nexai_prompt_registry", JSON.stringify(promptRegistry))
  }, [promptRegistry])

  useEffect(() => {
    storageService.setItem("nexai_shared_contents", JSON.stringify(sharedContents))
  }, [sharedContents])

  useEffect(() => {
    storageService.setItem("nexai_payment_gateway_config", JSON.stringify(paymentGatewayConfig))
  }, [paymentGatewayConfig])

  useEffect(() => {
    storageService.setItem("nexai_admin_activity_logs", JSON.stringify(adminActivityLogs))
  }, [adminActivityLogs])

  useEffect(() => {
    storageService.setItem("nexai_ai_usage", JSON.stringify(aiUsage))
  }, [aiUsage])

  useEffect(() => {
    storageService.setItem("nexai_coupons", JSON.stringify(coupons))
  }, [coupons])

  useEffect(() => {
    storageService.setItem("nexai_ai_feedback_logs", JSON.stringify(aiFeedbackLogs))
  }, [aiFeedbackLogs])

  useEffect(() => {
    storageService.setItem("nexai_survey_campaigns", JSON.stringify(surveyCampaigns))
  }, [surveyCampaigns])

  useEffect(() => {
    storageService.setItem("nexai_survey_submissions", JSON.stringify(surveySubmissions))
  }, [surveySubmissions])

  useEffect(() => {
    storageService.setItem("nexai_roadmap_features", JSON.stringify(roadmapFeatures))
  }, [roadmapFeatures])

  useEffect(() => {
    storageService.setItem("nexai_testimonials", JSON.stringify(testimonials))
  }, [testimonials])

  useEffect(() => {
    storageService.setItem("nexai_campaigns", JSON.stringify(campaigns))
  }, [campaigns])

  useEffect(() => {
    storageService.setItem("nexai_campaign_analytics", JSON.stringify(campaignAnalytics))
  }, [campaignAnalytics])

  useEffect(() => {
    storageService.setItem("nexai_user_campaign_interactions", JSON.stringify(userCampaignInteractions))
  }, [userCampaignInteractions])

  useEffect(() => {
    storageService.setItem("nexai_user_testimonial_statuses", JSON.stringify(userTestimonialStatuses))
  }, [userTestimonialStatuses])

  useEffect(() => {
    storageService.setItem("nexai_reminder_logs", JSON.stringify(reminderLogs))
  }, [reminderLogs])

  useEffect(() => {
    storageService.setItem("nexai_landing_content", JSON.stringify(landingContent))
  }, [landingContent])

  // Initialize StorageService (migrate localStorage → IndexedDB)
  useEffect(() => {
    storageService.init()
  }, [])

  // Daily quota check on mount
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0]
    if (aiUsage.date !== today) {
      const { limit } = getActiveUserPlanDetails()
      setAiUsage({ date: today, used: 0, limit })
    }
  }, [])

  // Restore auth session from stored tokens on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = storageService.getItem('nexai_access_token')
      if (token) {
        apiClient.setTokens(token, storageService.getItem('nexai_refresh_token') || '')
        const res = await apiClient.get<UserProfile>('/api/me')
        if (res.success && res.data) {
          setCurrentUser(res.data)
          setIsLoggedIn(true)
        } else {
          storageService.removeItem('nexai_access_token')
          storageService.removeItem('nexai_refresh_token')
          apiClient.clearTokens()
        }
      }
    }
    initAuth()
  }, [])

  // Fetch admin data from API on mount (minimal integration)
  useEffect(() => {
    if (!isLoggedIn) return;
    const loadAdminData = async () => {
      try {
        const usersRes = await apiClient.get<{ data: any[] }>('/api/admin/users');
        if (usersRes.success && usersRes.data) {
          const users = usersRes.data.data || usersRes.data;
          if (Array.isArray(users)) setAdminUsers(users);
        }
      } catch {
        // Silently fall back to localStorage/defaults
      }
    };
    loadAdminData();
  }, [isLoggedIn]);

  // Admin Actions
  const setModuleFlag = (flag: keyof ModuleFlags, val: FeatureStatus) => {
    setModuleFlags((prev) => ({ ...prev, [flag]: val }))
    addAdminActivityLog("Feature Flag Update", `Modul ${flag} diatur ke status ${val}.`)
  }

  const updateProductConfig = (updates: Partial<ProductConfig>) => {
    setProductConfig((prev) => ({ ...prev, ...updates }))
    Object.entries(updates).forEach(([key, val]) => {
      const displayVal = (key === "aiGeminiKey" || key === "aiDeepseekKey" || key === "aiGrokKey") ? "••••••••••••••••" : val
      addAdminActivityLog("Product Configuration Update", `${key} diubah menjadi ${displayVal}.`)
    })
  }

  const addAdminUser = (user: AdminUser) => {
    setAdminUsers((prev) => [...prev, user])
  }

  const updateAdminUser = (userId: string, updates: Partial<AdminUser>) => {
    setAdminUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = { ...u, ...updates }
          if (u.username === currentUser.username && updates.plan) {
            let planStr: "Free" | "Pro" | "Team" | "AI Premium" = "Free"
            if (updates.plan === "PRO") planStr = "Pro"
            else if (updates.plan === "ENTERPRISE") planStr = "Team"
            else if (updates.plan === "LIFETIME") planStr = "AI Premium"
            setCurrentUser((c) => ({ ...c, plan: planStr }))
          }
          return updated
        }
        return u
      })
    )
    const user = adminUsers.find((u) => u.id === userId)
    if (user) {
      const details = Object.entries(updates).map(([k, v]) => `${k} -> ${v}`).join(", ")
      addAdminActivityLog("User Subscription Updated", `User ${user.name} (${user.username}) diperbarui: ${details}.`)
    }
  }

  const updatePrompt = (key: keyof PromptRegistry, val: string) => {
    setPromptRegistry((prev) => ({ ...prev, [key]: val }))
    addAdminActivityLog("Prompt Registry Updated", `Prompt untuk ${key} diperbarui.`)
  }

  const updateSharedContentStatus = (id: string, status: SharedContent["status"]) => {
    setSharedContents((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    )
    const content = sharedContents.find((c) => c.id === id)
    if (content) {
      addAdminActivityLog("Shared Content Moderated", `Konten "${content.title}" diatur ke status ${status}.`)
    }
  }

  const updatePaymentGatewayConfig = (gateway: keyof PaymentGatewayConfig, status: PaymentGatewayConfig[keyof PaymentGatewayConfig]) => {
    setPaymentGatewayConfig((prev) => ({ ...prev, [gateway]: status }))
    addAdminActivityLog("Payment Gateway Configured", `Gateway ${gateway} diubah statusnya menjadi ${status}.`)
  }

  const addAdminActivityLog = (action: string, details: string) => {
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16)
    setAdminActivityLogs((prev) => [
      { id: `alog-${Date.now()}`, action, details, timestamp },
      ...prev,
    ])
  }

  const addCoupon = (coupon: Coupon) => {
    setCoupons((prev) => [coupon, ...prev])
    addAdminActivityLog("Coupon Created", `Kupon baru dibuat: ${coupon.code} (${coupon.discountPercent}% diskon).`)
  }

  const deleteCoupon = (code: string) => {
    setCoupons((prev) => prev.filter((c) => c.code !== code))
    addAdminActivityLog("Coupon Deleted", `Kupon ${code} dihapus.`)
  }

  const getActiveUserPlanDetails = () => {
    const matched = adminUsers.find(u => u.username === currentUser.username)
    if (matched) {
      return {
        plan: matched.plan,
        limit: matched.plan === "FREE" ? 3 : matched.plan === "PRO" ? 50 : matched.plan === "LIFETIME" ? 100 : 999999
      }
    }
    const planMap = {
      "Free": 3,
      "Pro": 50,
      "Team": 999999,
      "AI Premium": 100
    }
    const currentPlan = currentUser.plan || "Free"
    const limit = planMap[currentPlan] || 3
    const planName: "FREE" | "PRO" | "LIFETIME" | "ENTERPRISE" = currentPlan === "Free" ? "FREE" : currentPlan === "Pro" ? "PRO" : currentPlan === "Team" ? "ENTERPRISE" : "LIFETIME"
    return { plan: planName, limit }
  }

  const verifyAIQuota = (featureName: string): boolean => {
    if (productConfig.aiEnabled === false || moduleFlags.aiFeatures === "DISABLED") {
      alert("Fitur AI saat ini sedang dinonaktifkan oleh administrator.")
      return false
    }

    const { plan, limit } = getActiveUserPlanDetails()
    const today = new Date().toISOString().split("T")[0]
    
    let currentUsage = aiUsage
    if (aiUsage.date !== today) {
      currentUsage = { date: today, used: 0, limit }
      setAiUsage(currentUsage)
    } else if (aiUsage.limit !== limit) {
      currentUsage = { ...aiUsage, limit }
      setAiUsage(currentUsage)
    }

    if (plan === "ENTERPRISE") {
      return true
    }

    if (currentUsage.used >= currentUsage.limit) {
      setAIQuotaModal({
        show: true,
        used: currentUsage.used,
        limit: currentUsage.limit,
        plan: plan
      })
      return false
    }

    return true
  }

  const incrementAIUsage = (featureName: string) => {
    const today = new Date().toISOString().split("T")[0]
    const { plan, limit } = getActiveUserPlanDetails()
    
    setAiUsage((prev) => {
      const nextUsed = prev.date === today ? prev.used + 1 : 1
      return { date: today, used: nextUsed, limit }
    })

    const dataScopeMap: Record<string, string[]> = {
      "task_breakdown": ["Tasks", "Projects"],
      "goal_roadmap": ["Goals", "Milestones"],
      "travel_planner": ["Trips", "Checklists", "Budgets"],
      "wishlist_saving_plan": ["Wishlist", "Financial Accounts"],
      "project_milestone": ["Projects", "Tasks"],
      "travel_checklist": ["Trips", "Checklists"],
      "travel_budget": ["Trips", "Budgets"],
      "travel_itinerary": ["Trips", "Agenda"]
    }
    const accessedData = dataScopeMap[featureName] || ["General Data"]
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16)
    
    setAiAccessHistory((prev) => [
      {
        id: `ai-${Date.now()}`,
        timestamp,
        action: featureName.replace(/_/g, " ").toUpperCase(),
        accessedData,
      },
      ...prev,
    ])
  }
  
  const unreadCount = notifications.filter((n) => n.unread).length

  const addTransaction = async (t: Transaction) => {
    const res = await apiClient.post<Transaction>('/api/transactions', t)
    if (res.success && res.data) {
      setTransactions((prev) => [res.data!, ...prev])
    } else {
      setTransactions((prev) => [t, ...prev])
    }
  }

  const updateTransaction = async (transactionId: string, updates: Partial<Transaction>) => {
    const res = await apiClient.put<Transaction>(`/api/transactions/${transactionId}`, updates)
    if (res.success && res.data) {
      setTransactions((prev) => prev.map((t) => (t.id === transactionId ? res.data! : t)))
    } else {
      setTransactions((prev) => prev.map((t) => (t.id === transactionId ? { ...t, ...updates } : t)))
    }
  }

  const deleteTransaction = async (transactionId: string) => {
    const res = await apiClient.delete(`/api/transactions/${transactionId}`)
    if (res.success) {
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId))
    } else {
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId))
    }
  }

  const updateAccountBalance = async (accountId: string, newBalance: number) => {
    const res = await apiClient.put<Account>(`/api/accounts/${accountId}`, { balance: newBalance })
    if (res.success && res.data) {
      setAccounts((prev) =>
        prev.map((a) => (a.id === accountId ? res.data! : a))
      )
    } else {
      setAccounts((prev) =>
        prev.map((a) => (a.id === accountId ? { ...a, balance: Math.max(0, newBalance) } : a))
      )
    }
  }

  const addAccount = async (a: Account) => {
    const res = await apiClient.post<Account>('/api/accounts', a)
    if (res.success && res.data) {
      setAccounts((prev) => [...prev, res.data!])
    } else {
      setAccounts((prev) => [...prev, a])
    }
  }

  const updateAccount = async (accountId: string, updates: Partial<Account>) => {
    const res = await apiClient.put<Account>(`/api/accounts/${accountId}`, updates)
    if (res.success && res.data) {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? res.data! : a)))
    } else {
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, ...updates } : a)))
    }
  }

  const deleteAccount = async (accountId: string) => {
    const res = await apiClient.delete(`/api/accounts/${accountId}`)
    if (res.success) {
      setAccounts((prev) => prev.filter((a) => a.id !== accountId))
    } else {
      setAccounts((prev) => prev.filter((a) => a.id !== accountId))
    }
  }

  const addGoal = async (g: Goal) => {
    const res = await apiClient.post<Goal>('/api/goals', g)
    if (res.success && res.data) {
      setGoals((prev) => [...prev, res.data!])
    } else {
      setGoals((prev) => [...prev, { ...g, milestones: g.milestones || [], relatedTasks: [], relatedProjects: [] }])
    }
  }

  const addGoalProgress = async (goalId: string, amount: number) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}/progress`, { amount })
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    } else {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? { ...g, currentAmount: Math.min(g.currentAmount + amount, g.targetAmount) }
            : g
        )
      )
    }
  }

  const addGoalMilestone = async (goalId: string, title: string) => {
    const res = await apiClient.post<Goal>(`/api/goals/${goalId}/milestones`, { title })
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    } else {
      setGoals((prev) =>
        prev.map((g) => {
          if (g.id === goalId) {
            const milestones = g.milestones || []
            const newM = { id: `m-${Date.now()}`, title, completed: false }
            return { ...g, milestones: [...milestones, newM] }
          }
        return g
      })
    )
    }
  }

  const toggleGoalMilestone = async (goalId: string, milestoneId: string) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}/milestones/${milestoneId}/toggle`, {})
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    } else {
      setGoals((prev) =>
        prev.map((g) => {
          if (g.id === goalId) {
            const milestones = (g.milestones || []).map((m) =>
              m.id === milestoneId ? { ...m, completed: !m.completed } : m
            )
            return { ...g, milestones }
          }
          return g
        })
      )
    }
  }

  const updateGoal = async (goalId: string, updatedGoal: Partial<Goal>) => {
    const res = await apiClient.put<Goal>(`/api/goals/${goalId}`, updatedGoal)
    if (res.success && res.data) {
      setGoals((prev) => prev.map((g) => (g.id === goalId ? res.data! : g)))
    } else {
      setGoals((prev) =>
        prev.map((g) => (g.id === goalId ? { ...g, ...updatedGoal } : g))
      )
    }
  }

  const deleteGoal = async (goalId: string) => {
    const res = await apiClient.delete(`/api/goals/${goalId}`)
    if (res.success) {
      setGoals((prev) => prev.filter((g) => g.id !== goalId))
    } else {
      setGoals((prev) => prev.filter((g) => g.id !== goalId))
    }
  }

  const addHolding = async (h: Holding) => {
    const res = await apiClient.post<Holding>('/api/holdings', h)
    if (res.success && res.data) {
      setHoldings((prev) => [...prev, res.data!])
    } else {
      setHoldings((prev) => [...prev, h])
    }
  }

  const updateHolding = async (holdingId: string, updates: Partial<Holding>) => {
    const res = await apiClient.put<Holding>(`/api/holdings/${holdingId}`, updates)
    if (res.success && res.data) {
      setHoldings((prev) => prev.map((h) => (h.id === holdingId ? res.data! : h)))
    } else {
      setHoldings((prev) => prev.map((h) => (h.id === holdingId ? { ...h, ...updates } : h)))
    }
  }

  const deleteHolding = async (holdingId: string) => {
    const res = await apiClient.delete(`/api/holdings/${holdingId}`)
    if (res.success) {
      setHoldings((prev) => prev.filter((h) => h.id !== holdingId))
    } else {
      setHoldings((prev) => prev.filter((h) => h.id !== holdingId))
    }
  }

  const addWeddingEvent = (w: WeddingEvent) => {
    setWeddingEvents((prev) => [w, ...prev])
  }

  const addTrip = async (t: Trip) => {
    const res = await apiClient.post<Trip>('/api/trips', t)
    if (res.success && res.data) {
      setTrips((prev) => [...prev, res.data!])
    } else {
      setTrips((prev) => [...prev, { ...t, savings: t.savings ?? 0, status: t.status ?? "Saving" }])
    }
  }

  const deleteTrip = async (tripId: string) => {
    const res = await apiClient.delete(`/api/trips/${tripId}`)
    if (res.success) {
      setTrips((prev) => prev.filter((t) => t.id !== tripId))
    } else {
      setTrips((prev) => prev.filter((t) => t.id !== tripId))
    }
  }

  const addTripExpense = async (tripId: string, amount: number) => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/expenses`, { amount })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    }
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id === tripId) {
          const newSpent = t.spent + amount
          const newSavings = Math.max(0, t.savings - amount)
          addTransaction({
            id: `t-trip-exp-${Date.now()}`,
            accountId: "cash-wallet",
            category: "Travel",
            title: `Expense Trip: ${t.name}`,
            amount: amount,
            type: "EXPENSE",
            date: new Date().toISOString().split("T")[0]
          })
          return { ...t, spent: newSpent, savings: newSavings }
        }
        return t
      })
    )
  }

  // v2.2 Travel Savings functions
  const addTripSaving = async (tripId: string, amount: number, sourceAccountId: string) => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/savings`, { amount, sourceAccountId })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
      return
    }

    const account = accounts.find((a) => a.id === sourceAccountId)
    if (!account) return

    updateAccountBalance(sourceAccountId, account.balance - amount)

    setTrips((prev) =>
      prev.map((t) => {
        if (t.id === tripId) {
          const newSavings = t.savings + amount
          const newStatus = newSavings >= t.budget ? ("Ready" as const) : t.status
          addTransaction({
            id: `t-saving-${Date.now()}`,
            accountId: sourceAccountId,
            category: "Tabungan",
            title: `Tabungan Travel: ${t.name}`,
            amount: amount,
            type: "EXPENSE",
            date: new Date().toISOString().split("T")[0],
          })
          addActivityLog({
            id: `act-save-${Date.now()}`,
            type: "TRAVEL",
            title: "Tabungan Perjalanan Dicatat",
            description: `Menyisihkan ${amount} untuk trip '${t.name}' dari ${account.name}.`,
            timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
          })
          return { ...t, savings: newSavings, status: newStatus }
        }
        return t
      })
    )
  }

  const setTripStatus = async (tripId: string, status: Trip["status"]) => {
    const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, { status })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    } else {
      setTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, status } : t))
      )
    }

    const trip = trips.find((t) => t.id === tripId)
    if (trip) {
      addActivityLog({
        id: `act-trip-status-${Date.now()}`,
        type: "TRAVEL",
        title: "Status Perjalanan Diperbarui",
        description: `Trip '${trip.name}' sekarang berstatus: ${status}.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })
    }
  }

  const updateTrip = async (tripId: string, updatedTrip: Partial<Trip>) => {
    const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, updatedTrip)
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    } else {
      setTrips((prev) =>
        prev.map((t) => {
          if (t.id === tripId) {
            const merged = { ...t, ...updatedTrip }
            if (updatedTrip.budgetBreakdown) {
              const b = updatedTrip.budgetBreakdown
              merged.budget = b.transport + b.accommodation + b.food + b.tourism + b.shopping + b.emergencyFund + b.other
            }
            return merged
          }
          return t
        })
      )
    }

    const trip = trips.find((t) => t.id === tripId)
    if (trip && updatedTrip.status && updatedTrip.status !== trip.status) {
      addActivityLog({
        id: `act-trip-status-${Date.now()}`,
        type: "TRAVEL",
        title: "Status Perjalanan Diperbarui",
        description: `Trip '${trip.name}' sekarang berstatus: ${updatedTrip.status}.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })

      addNotification({
        id: `notif-trip-status-${Date.now()}`,
        category: "TRAVEL",
        title: "Status Trip Diperbarui",
        description: `Trip '${trip.name}' sekarang berada di fase ${updatedTrip.status}.`,
        time: "Baru saja",
        unread: true,
      })
    }
  }

  const addTask = async (task: Task) => {
    const res = await apiClient.post<Task>('/api/tasks', task)
    if (res.success && res.data) {
      setTasks((prev) => [res.data!, ...prev])
    } else {
      setTasks((prev) => [task, ...prev])
    }
  }

  const updateTaskStatus = async (taskId: string, newStatus: Task["status"]) => {
    const res = await apiClient.put<Task>(`/api/tasks/${taskId}/status`, { status: newStatus })
    if (res.success && res.data) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data! : t)))
    } else {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      )
    }
  }

  const deleteTask = async (taskId: string) => {
    const res = await apiClient.delete(`/api/tasks/${taskId}`)
    if (res.success) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
    } else {
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
    }
  }

  // v2.2 Task CRUD upgrades
  const updateTask = async (taskId: string, updatedTask: Partial<Task>) => {
    const res = await apiClient.put<Task>(`/api/tasks/${taskId}`, updatedTask)
    if (res.success && res.data) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data! : t)))
    } else {
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updatedTask } : t))
      )
    }
  }

  const duplicateTask = (taskId: string) => {
    const taskToDup = tasks.find((t) => t.id === taskId)
    if (taskToDup) {
      const cloned: Task = {
        ...taskToDup,
        id: `tsk-${Date.now()}`,
        title: `${taskToDup.title} (Salinan)`,
      }
      setTasks((prev) => [cloned, ...prev])

      addActivityLog({
        id: `act-task-dup-${Date.now()}`,
        type: "TASK",
        title: "Tugas Diduplikasi",
        description: `Menduplikasi tugas '${taskToDup.title}'.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })
    }
  }

  const convertTaskToProject = (taskId: string) => {
    const taskToConvert = tasks.find((t) => t.id === taskId)
    if (taskToConvert) {
      const newProjId = `proj-${Date.now()}`
      addProject({
        id: newProjId,
        title: taskToConvert.title,
        description: taskToConvert.description || `Proyek dikonversi dari tugas: ${taskToConvert.title}`,
        progress: 0,
        status: "PLANNING",
        color: "#8b5cf6",
      })

      updateTask(taskId, { projectId: newProjId })

      addActivityLog({
        id: `act-task-conv-${Date.now()}`,
        type: "TASK",
        title: "Tugas Dikonversi Menjadi Proyek",
        description: `Mengonversi '${taskToConvert.title}' menjadi proyek mandiri.`,
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      })
    }
  }

  const addProject = async (project: Project) => {
    const res = await apiClient.post<Project>('/api/projects', project)
    if (res.success && res.data) {
      setProjects((prev) => [...prev, res.data!])
    } else {
      setProjects((prev) => [...prev, project])
    }
  }

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    const res = await apiClient.put<Project>(`/api/projects/${projectId}`, updates)
    if (res.success && res.data) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.data! : p)))
    } else {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, ...updates } : p)))
    }
  }

  const deleteProject = async (projectId: string) => {
    const res = await apiClient.delete(`/api/projects/${projectId}`)
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
    } else {
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
    }
  }

  const updateProjectProgress = async (projectId: string, progress: number) => {
    const res = await apiClient.put<Project>(`/api/projects/${projectId}`, { progress })
    if (res.success && res.data) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.data! : p)))
    } else {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, progress: Math.min(100, Math.max(0, progress)) } : p))
      )
    }
  }

  const addWishlist = async (item: WishlistItem) => {
    const res = await apiClient.post<WishlistItem>('/api/wishlists', item)
    if (res.success && res.data) {
      setWishlist((prev) => [res.data!, ...prev])
    } else {
      setWishlist((prev) => [item, ...prev])
    }
  }

  const updateWishlist = async (wishlistId: string, updates: Partial<WishlistItem>) => {
    const res = await apiClient.put<WishlistItem>(`/api/wishlists/${wishlistId}`, updates)
    if (res.success && res.data) {
      setWishlist((prev) => prev.map((w) => (w.id === wishlistId ? res.data! : w)))
    } else {
      setWishlist((prev) => prev.map((w) => (w.id === wishlistId ? { ...w, ...updates } : w)))
    }
  }

  const toggleWishlistPurchased = (wishlistId: string) => {
    setWishlist((prev) =>
      prev.map((w) => (w.id === wishlistId ? { ...w, isPurchased: !w.isPurchased } : w))
    )
  }

  const deleteWishlist = async (wishlistId: string) => {
    const res = await apiClient.delete(`/api/wishlists/${wishlistId}`)
    if (res.success) {
      setWishlist((prev) => prev.filter((w) => w.id !== wishlistId))
    } else {
      setWishlist((prev) => prev.filter((w) => w.id !== wishlistId))
    }
  }

  const addActivityLog = (log: ActivityLog) => {
    setActivities((prev) => [log, ...prev])
  }

  // NEXAI v2.2 Action handlers
  const login = (role: "admin" | "user", userDetails?: { name: string; email: string; username: string; plan: string }) => {
    setIsLoggedIn(true)
    setIsUnlocked(true)
    if (userDetails) {
      let planVal: "Free" | "Pro" | "Team" | "AI Premium" = "Free"
      if (userDetails.plan === "AI Premium" || userDetails.plan === "LIFETIME") planVal = "AI Premium"
      else if (userDetails.plan === "Team" || userDetails.plan === "ENTERPRISE") planVal = "Team"
      else if (userDetails.plan === "Pro" || userDetails.plan === "PRO") planVal = "Pro"

      setCurrentUser({
        name: userDetails.name,
        email: userDetails.email,
        username: userDetails.username,
        bio: "Tech Enthusiast & Software Engineer. Misi hidup saya adalah menyederhanakan pelacakan keuangan dan produktivitas.",
        avatar: userDetails.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase() || "UX",
        plan: planVal
      })
    } else {
      setCurrentUser((prev) => {
        if (prev.email && prev.email !== "imam@example.com" && prev.name !== "Imam Ariadi") {
          return prev
        }
        if (role === "admin") {
          return { ...prev, name: "Imam Ariadi (Admin)", email: "imamariadi77@gmail.com", username: "imam_admin", plan: "AI Premium" }
        }
        return { ...prev, name: "Imam Ariadi", email: "gamerapin139@gmail.com", username: "gamerapin139", plan: "Pro" }
      })
    }
  }

  const loginUser = async (email: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: UserProfile }>('/api/auth/login', { email, password })
    if (res.success && res.data) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      setCurrentUser(res.data.user)
      return { success: true }
    }
    return res
  }

  const registerUser = async (email: string, username: string, password: string) => {
    const res = await apiClient.post<{ accessToken: string; refreshToken: string; user: UserProfile }>('/api/auth/register', { email, username, password })
    if (res.success && res.data) {
      storageService.setItem('nexai_access_token', res.data.accessToken)
      storageService.setItem('nexai_refresh_token', res.data.refreshToken)
      apiClient.setTokens(res.data.accessToken, res.data.refreshToken)
      setCurrentUser(res.data.user)
      return { success: true }
    }
    return res
  }

  const logout = async () => {
    try {
      await apiClient.post('/api/auth/logout', { refreshToken: storageService.getItem('nexai_refresh_token') })
    } catch {}
    storageService.removeItem('nexai_access_token')
    storageService.removeItem('nexai_refresh_token')
    apiClient.clearTokens()
    setCurrentUser({
      name: "Imam Ariadi",
      email: "imam@example.com",
      username: "imam_ariadi",
      bio: "Tech Enthusiast & Software Engineer. Misi hidup saya adalah menyederhanakan pelacakan keuangan dan produktivitas.",
      avatar: "IA",
      plan: "Free",
    })
    setIsLoggedIn(false)
    setIsUnlocked(false)
  }

  const updateProfile = async (data: Partial<UserProfile>) => {
    const res = await apiClient.put<UserProfile>('/api/me', data)
    if (res.success && res.data) {
      setCurrentUser((prev) => ({ ...prev, ...res.data }))
      return { success: true }
    }
    return res
  }

  const updateSettings = async (data: any) => {
    return apiClient.put<{ settings: any }>('/api/settings', data)
  }

  const updatePrivacy = async (data: any) => {
    return apiClient.put<{ privacy: any }>('/api/privacy', data)
  }

  const lockScreen = () => {
    setIsUnlocked(false)
  }

  const unlockScreen = () => {
    setIsUnlocked(true)
  }

  const setFeatureFlag = (flag: keyof FeatureFlags, val: boolean) => {
    setFeatureFlags((prev) => ({ ...prev, [flag]: val }))
  }

  const setAIConsent = (consent: keyof AIConsents, val: boolean) => {
    setAiConsents((prev) => ({ ...prev, [consent]: val }))
  }

  const addTeam = async (team: Team) => {
    const res = await apiClient.post<Team>('/api/teams', team)
    if (res.success && res.data) {
      setTeams((prev) => [...prev, res.data!])
    } else {
      setTeams((prev) => [...prev, team])
    }
  }

  const updateTeam = async (teamId: string, updates: Partial<Team>) => {
    const res = await apiClient.put<Team>(`/api/teams/${teamId}`, updates)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    } else {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, ...updates } : t)))
    }
  }

  const deleteTeam = async (teamId: string) => {
    const res = await apiClient.delete(`/api/teams/${teamId}`)
    if (res.success) {
      setTeams((prev) => prev.filter((t) => t.id !== teamId))
    } else {
      setTeams((prev) => prev.filter((t) => t.id !== teamId))
    }
  }

  const addTeamMember = async (teamId: string, member: TeamMember) => {
    const res = await apiClient.post<Team>(`/api/teams/${teamId}/members`, member)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    } else {
      setTeams((prev) =>
        prev.map((t) => (t.id === teamId ? { ...t, members: [...t.members, member] } : t))
      )
    }
  }

  const removeTeamMember = async (teamId: string, userId: string) => {
    const res = await apiClient.delete<Team>(`/api/teams/${teamId}/members/${userId}`)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    } else {
      setTeams((prev) =>
        prev.map((t) =>
          t.id === teamId ? { ...t, members: t.members.filter((m) => m.id !== userId) } : t
        )
      )
    }
  }

  const addFeedback = async (feedback: any) => {
    await apiClient.post('/api/feedback', feedback)
  }

  // v2.2 Notification actions
  const markAllNotificationsAsRead = async () => {
    const res = await apiClient.put('/api/notifications/read-all', {})
    if (res.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
    } else {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
    }
  }

  const toggleNotificationRead = async (id: string) => {
    const res = await apiClient.put<NotificationItem>(`/api/notifications/${id}/read`, {})
    if (res.success && res.data) {
      setNotifications((prev) => prev.map((n) => (n.id === id ? res.data! : n)))
    } else {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
      )
    }
  }

  const deleteNotification = async (id: string) => {
    const res = await apiClient.delete(`/api/notifications/${id}`)
    if (res.success) {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    } else {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }
  }

  const addNotification = async (n: NotificationItem) => {
    const res = await apiClient.post<NotificationItem>('/api/notifications', n)
    if (res.success && res.data) {
      setNotifications((prev) => [res.data!, ...prev])
    } else {
      setNotifications((prev) => [n, ...prev])
    }
  }

  // v2.2 AI Dataset Feedback logger
  const logAIFeedback = async (promptType: string, originalOutput: unknown, revisedOutput: unknown) => {
    const res = await apiClient.post<AIFeedbackLog>('/api/ai/feedback', { promptType, originalOutput, revisedOutput })
    if (res.success && res.data) {
      setAiFeedbackLogs((prev) => [...prev, res.data!])
    } else {
      setAiFeedbackLogs((prev) => [
        ...prev,
        {
          id: `fb-${Date.now()}`,
          timestamp: new Date().toISOString(),
          promptType,
          originalOutput,
          revisedOutput,
        },
      ])
    }

    addActivityLog({
      id: `act-ai-fb-${Date.now()}`,
      type: "TASK",
      title: "Umpan Balik AI Disimpan",
      description: `Menyimpan data koreksi pengguna untuk model kapabilitas '${promptType}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
  }

  // NEXAI v3.3 Testimonial System Actions
  const addTestimonial = async (testimonial: Testimonial) => {
    const res = await apiClient.post<Testimonial>('/api/testimonials', testimonial)
    if (res.success && res.data) {
      setTestimonials((prev) => [...prev, res.data!])
    } else {
      setTestimonials((prev) => [...prev, testimonial])
    }
    setUserTestimonialStatuses((prev) => {
      const existing = prev.find((s) => s.userId === testimonial.userId)
      const newStatus = { userId: testimonial.userId, testimonialId: testimonial.id, status: "SUBMITTED" as TestimonialParticipationStatus, updatedAt: new Date().toISOString() }
      if (existing) {
        return prev.map((s) => s.userId === testimonial.userId ? newStatus : s)
      }
      return [...prev, newStatus]
    })
    addAdminActivityLog("Testimonial Submitted", `Testimonial baru dari ${testimonial.displayName}.`)
  }

  const getUserTestimonialStatus = (userId: string): TestimonialParticipationStatus => {
    const recorded = userTestimonialStatuses.find((s) => s.userId === userId)
    if (recorded) return recorded.status
    const hasTestimonial = testimonials.some((t) => t.userId === userId && t.status !== "ARCHIVED")
    if (hasTestimonial) return "SUBMITTED"
    return "NEVER_SUBMITTED"
  }

  const updateTestimonialStatus = async (testimonialId: string, status: TestimonialStatus) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}/status`, { status })
    if (res.success && res.data) {
      setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
    } else {
      setTestimonials((prev) =>
        prev.map((t) => t.id === testimonialId ? { ...t, status, updatedAt: new Date().toISOString(), ...(status === "PUBLISHED" ? { publishedAt: new Date().toISOString() } : {}) } : t)
      )
    }
    setUserTestimonialStatuses((prev) =>
      prev.map((s) => {
        if (s.testimonialId !== testimonialId) return s
        let mapped: TestimonialParticipationStatus
        if (status === "REJECTED") mapped = "REJECTED"
        else if (status === "PUBLISHED") mapped = "PUBLISHED"
        else if (status === "ARCHIVED") mapped = "ARCHIVED"
        else mapped = "SUBMITTED"
        return { ...s, status: mapped, updatedAt: new Date().toISOString() }
      })
    )
  }

  const updateTestimonial = async (testimonialId: string, updates: Partial<Testimonial>) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}`, updates)
    if (res.success && res.data) {
      setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
    } else {
      setTestimonials((prev) =>
        prev.map((t) => t.id === testimonialId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t)
      )
    }
  }

  const deleteTestimonial = async (testimonialId: string) => {
    const res = await apiClient.delete(`/api/testimonials/${testimonialId}`)
    if (res.success) {
      setTestimonials((prev) => prev.filter((t) => t.id !== testimonialId))
    }
    setUserTestimonialStatuses((prev) => prev.filter((s) => s.testimonialId !== testimonialId))
    addAdminActivityLog("Testimonial Deleted", `Testimonial ${testimonialId} dihapus.`)
  }

  const resubmitTestimonial = async (testimonialId: string, updates: Partial<Testimonial>) => {
    const res = await apiClient.put<Testimonial>(`/api/testimonials/${testimonialId}`, { ...updates, status: "SUBMITTED" })
    if (res.success && res.data) {
      setTestimonials((prev) => prev.map((t) => (t.id === testimonialId ? res.data! : t)))
    } else {
      setTestimonials((prev) =>
        prev.map((t) => t.id === testimonialId ? { ...t, ...updates, status: "SUBMITTED" as TestimonialStatus, updatedAt: new Date().toISOString() } : t)
      )
    }
    setUserTestimonialStatuses((prev) =>
      prev.map((s) => s.testimonialId === testimonialId ? { ...s, status: "SUBMITTED" as TestimonialParticipationStatus, updatedAt: new Date().toISOString() } : s)
    )
    addAdminActivityLog("Testimonial Resubmitted", `Testimonial ${testimonialId} diperbarui.`)
  }

  const getActiveTestimonial = (userId: string): Testimonial | undefined => {
    return testimonials.find((t) => t.userId === userId && t.status !== "ARCHIVED")
  }

  // NEXAI v3.4 Campaign Engagement System Actions
  const addCampaign = async (campaign: Campaign) => {
    const res = await apiClient.post<Campaign>('/api/campaigns', campaign)
    if (res.success && res.data) {
      setCampaigns((prev) => [...prev, res.data!])
      setCampaignAnalytics((prev) => [...prev, { campaignId: res.data!.id, views: 0, started: 0, completed: 0, remindLater: 0, dismissed: 0, reminderSent: 0, reminderViewed: 0, reminderClicked: 0 }])
    } else {
      setCampaigns((prev) => [...prev, campaign])
      setCampaignAnalytics((prev) => [...prev, { campaignId: campaign.id, views: 0, started: 0, completed: 0, remindLater: 0, dismissed: 0, reminderSent: 0, reminderViewed: 0, reminderClicked: 0 }])
    }
    addAdminActivityLog("Campaign Created", `Campaign baru dibuat: ${campaign.title} (${campaign.type}).`)
  }

  const logReminderAction = async (campaignId: string, userId: string, action: ReminderLog["action"]) => {
    await apiClient.post(`/api/reminders/${campaignId}/dismiss`, { userId, action })
    const log: ReminderLog = { id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, campaignId, userId, action, timestamp: new Date().toISOString() }
    setReminderLogs((prev) => [...prev, log])
    if (action === "SENT") {
      setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderSent: a.reminderSent + 1 } : a))
    } else if (action === "VIEWED") {
      setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderViewed: a.reminderViewed + 1 } : a))
    } else if (action === "CLICKED") {
      setCampaignAnalytics((prev) => prev.map((a) => a.campaignId === campaignId ? { ...a, reminderClicked: a.reminderClicked + 1 } : a))
    }
  }

  const updateCampaign = async (campaignId: string, updates: Partial<Campaign>) => {
    const res = await apiClient.put<Campaign>(`/api/campaigns/${campaignId}`, updates)
    if (res.success && res.data) {
      setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setCampaigns((prev) =>
        prev.map((c) => c.id === campaignId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c)
      )
    }
    const campaign = campaigns.find((c) => c.id === campaignId)
    if (campaign) {
      addAdminActivityLog("Campaign Updated", `Campaign ${campaign.title} diperbarui.`)
    }
  }

  const deleteCampaign = async (campaignId: string) => {
    const campaign = campaigns.find((c) => c.id === campaignId)
    setCampaigns((prev) => prev.filter((c) => c.id !== campaignId))
    setCampaignAnalytics((prev) => prev.filter((a) => a.campaignId !== campaignId))
    if (campaign) {
      addAdminActivityLog("Campaign Deleted", `Campaign ${campaign.title} dihapus.`)
    }
  }

  const logCampaignView = (campaignId: string) => {
    setCampaignAnalytics((prev) =>
      prev.map((a) => a.campaignId === campaignId ? { ...a, views: a.views + 1 } : a)
    )
  }

  const logCampaignStarted = (campaignId: string) => {
    setCampaignAnalytics((prev) =>
      prev.map((a) => a.campaignId === campaignId ? { ...a, started: a.started + 1 } : a)
    )
  }

  const logCampaignCompleted = (campaignId: string) => {
    setCampaignAnalytics((prev) =>
      prev.map((a) => a.campaignId === campaignId ? { ...a, completed: a.completed + 1 } : a)
    )
  }

  const setUserCampaignInteraction = (campaignId: string, userId: string, status: PopupDismissStatus) => {
    setUserCampaignInteractions((prev) => {
      const existing = prev.find((i) => i.campaignId === campaignId && i.userId === userId)
      const now = new Date().toISOString()
      if (existing) {
        return prev.map((i) =>
          i.campaignId === campaignId && i.userId === userId
            ? { ...i, status, ...(status === "REMIND_LATER" ? { remindedAt: now } : {}), ...(status === "COMPLETED" ? { completedAt: now } : {}), ...(status === "DISMISSED" ? { dismissedAt: now } : {}) }
            : i
        )
      }
      return [...prev, { campaignId, userId, status, ...(status === "REMIND_LATER" ? { remindedAt: now } : {}), ...(status === "COMPLETED" ? { completedAt: now } : {}), ...(status === "DISMISSED" ? { dismissedAt: now } : {}) }]
    })
    if (status === "REMIND_LATER") {
      setCampaignAnalytics((prev) =>
        prev.map((a) => a.campaignId === campaignId ? { ...a, remindLater: a.remindLater + 1 } : a)
      )
    }
    if (status === "DISMISSED") {
      setCampaignAnalytics((prev) =>
        prev.map((a) => a.campaignId === campaignId ? { ...a, dismissed: a.dismissed + 1 } : a)
      )
    }
  }

  const getActiveCampaigns = (): Campaign[] => {
    const now = new Date().toISOString()
    return campaigns.filter((c) => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now)
  }

  const isUserEligibleForCampaign = (campaign: Campaign, userId: string): boolean => {
    switch (campaign.audience) {
      case "ALL_USERS":
        return true
      case "NEW_USERS":
        return true
      case "ACTIVE_USERS":
        return true
      case "FREE_USERS":
        return currentUser.plan === "Free"
      case "PRO_USERS":
        return currentUser.plan === "Pro" || currentUser.plan === "AI Premium"
      case "USERS_WITH_GOALS":
        return goals.length > 0
      case "USERS_WITH_TRAVEL":
        return trips.length > 0
      case "USERS_WITH_AI_USAGE":
        return aiUsage.used > 0
      case "USERS_WITHOUT_TESTIMONIAL":
        return getUserTestimonialStatus(userId) === "NEVER_SUBMITTED"
      default:
        return true
    }
  }

  const getNextCampaignForUser = (userId: string): Campaign | null => {
    const active = getActiveCampaigns().sort((a, b) => a.priority - b.priority)
    for (const campaign of active) {
      if (!isUserEligibleForCampaign(campaign, userId)) continue
      if (hasUserSubmittedForCampaign(campaign, userId)) continue
      const interaction = userCampaignInteractions.find((i) => i.campaignId === campaign.id && i.userId === userId)
      if (!interaction) return campaign
      if (interaction.status === "COMPLETED") continue
      if (interaction.status === "REMIND_LATER" && interaction.remindedAt) {
        const remindedDate = new Date(interaction.remindedAt)
        const daysToWait = campaign.frequency === "AFTER_3_DAYS" ? 3 : campaign.frequency === "AFTER_7_DAYS" ? 7 : campaign.frequency === "AFTER_14_DAYS" ? 14 : campaign.customDays || 3
        const nextShow = new Date(remindedDate)
        nextShow.setDate(nextShow.getDate() + daysToWait)
        if (new Date() >= nextShow) return campaign
      }
      if (interaction.status === "DISMISSED") {
        const daysToWait = campaign.frequency === "AFTER_3_DAYS" ? 3 : campaign.frequency === "AFTER_7_DAYS" ? 7 : campaign.frequency === "AFTER_14_DAYS" ? 14 : campaign.customDays || 3
        if (interaction.dismissedAt) {
          const dismissedDate = new Date(interaction.dismissedAt)
          const nextShow = new Date(dismissedDate)
          nextShow.setDate(nextShow.getDate() + daysToWait)
          if (new Date() >= nextShow) return campaign
        }
      }
    }
    return null
  }

  const campaignTypePriority: Record<CampaignType, number> = { FEEDBACK: 1, TESTIMONIAL: 2, ROADMAP_VOTING: 3, FUTURE: 4 }

  const hasUserSubmittedForCampaign = (campaign: Campaign, userId: string): boolean => {
    if (campaign.type === "FEEDBACK") {
      return surveySubmissions.some((s) => s.userId === userId)
    }
    if (campaign.type === "TESTIMONIAL") {
      const status = getUserTestimonialStatus(userId)
      return status !== "NEVER_SUBMITTED"
    }
    if (campaign.type === "ROADMAP_VOTING") {
      return roadmapFeatures.some((f) => f.votes.some((v) => v.userId === userId))
    }
    return false
  }

  // NEXAI v3.2 Feedback System Actions
  const addSurveyCampaign = async (campaign: SurveyCampaign) => {
    const res = await apiClient.post<SurveyCampaign>('/api/surveys', campaign)
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => [...prev, res.data!])
    } else {
      setSurveyCampaigns((prev) => [...prev, campaign])
    }
    addAdminActivityLog("Survey Campaign Created", `Survey baru dibuat: ${campaign.title}.`)
  }

  const updateSurveyCampaign = async (campaignId: string, updates: Partial<SurveyCampaign>) => {
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}`, updates)
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setSurveyCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, ...updates } : c))
      )
    }
    const campaign = surveyCampaigns.find((c) => c.id === campaignId)
    if (campaign) {
      addAdminActivityLog("Survey Campaign Updated", `Survey ${campaign.title} diperbarui.`)
    }
  }

  const deleteSurveyCampaign = async (campaignId: string) => {
    const res = await apiClient.delete(`/api/surveys/${campaignId}`)
    if (res.success) {
      setSurveyCampaigns((prev) => prev.filter((c) => c.id !== campaignId))
    }
    const campaign = surveyCampaigns.find((c) => c.id === campaignId)
    if (campaign) {
      addAdminActivityLog("Survey Campaign Deleted", `Survey ${campaign.title} dihapus.`)
    }
  }

  const addSurveyQuestion = async (campaignId: string, question: SurveyQuestion) => {
    const res = await apiClient.post<SurveyCampaign>(`/api/surveys/${campaignId}/questions`, question)
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setSurveyCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? { ...c, questions: [...c.questions, question] }
            : c
        )
      )
    }
  }

  const updateSurveyQuestion = async (campaignId: string, questionId: string, updates: Partial<SurveyQuestion>) => {
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}/questions/${questionId}`, updates)
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setSurveyCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                questions: c.questions.map((q) =>
                  q.id === questionId ? { ...q, ...updates } : q
                ),
              }
            : c
        )
      )
    }
  }

  const deleteSurveyQuestion = async (campaignId: string, questionId: string) => {
    const res = await apiClient.delete<SurveyCampaign>(`/api/surveys/${campaignId}/questions/${questionId}`)
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setSurveyCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? { ...c, questions: c.questions.filter((q) => q.id !== questionId) }
            : c
        )
      )
    }
  }

  const reorderSurveyQuestions = async (campaignId: string, questions: SurveyQuestion[]) => {
    const ordered = questions.map((q, i) => ({ ...q, order: i + 1 }))
    const res = await apiClient.put<SurveyCampaign>(`/api/surveys/${campaignId}/reorder`, { questions: ordered })
    if (res.success && res.data) {
      setSurveyCampaigns((prev) => prev.map((c) => (c.id === campaignId ? res.data! : c)))
    } else {
      setSurveyCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId ? { ...c, questions: ordered } : c
        )
      )
    }
  }

  const submitSurvey = async (campaignId: string, userId: string, userName: string, answers: SurveyAnswer[]) => {
    const payload = { userId, userName, answers, appVersion: "3.2.0" }
    const res = await apiClient.post<SurveySubmission>(`/api/surveys/${campaignId}/respond`, payload)
    if (res.success && res.data) {
      setSurveySubmissions((prev) => [...prev, res.data!])
      const now = new Date().toISOString().replace("T", " ").slice(0, 16)
      addActivityLog({
        id: `act-fb-${Date.now()}`,
        type: "TASK",
        title: "Survey Completed",
        description: `Anda telah menyelesaikan survey feedback.`,
        timestamp: now,
      })
      return res.data
    }
    const newSubmission: SurveySubmission = {
      id: `sub-${Date.now()}`,
      campaignId,
      userId,
      userName,
      answers,
      submittedAt: new Date().toISOString(),
      appVersion: "3.2.0",
    }
    setSurveySubmissions((prev) => [...prev, newSubmission])
    const now = new Date().toISOString().replace("T", " ").slice(0, 16)
    addActivityLog({
      id: `act-fb-${Date.now()}`,
      type: "TASK",
      title: "Survey Completed",
      description: `Anda telah menyelesaikan survey feedback.`,
      timestamp: now,
    })
    return newSubmission
  }

  const deleteSurveySubmission = async (submissionId: string) => {
    const res = await apiClient.delete(`/api/surveys/submissions/${submissionId}`)
    if (res.success) {
      setSurveySubmissions((prev) => prev.filter((s) => s.id !== submissionId))
    } else {
      setSurveySubmissions((prev) => prev.filter((s) => s.id !== submissionId))
    }
  }

  // Roadmap Voting Actions
  const addRoadmapFeature = async (feature: RoadmapFeature) => {
    const res = await apiClient.post<RoadmapFeature>('/api/roadmap', feature)
    if (res.success && res.data) {
      setRoadmapFeatures((prev) => [...prev, res.data!])
    } else {
      setRoadmapFeatures((prev) => [...prev, feature])
    }
    addAdminActivityLog("Roadmap Feature Created", `Fitur baru ditambahkan ke roadmap: ${feature.title}.`)
  }

  const updateRoadmapFeature = async (featureId: string, updates: Partial<RoadmapFeature>) => {
    const res = await apiClient.put<RoadmapFeature>(`/api/roadmap/${featureId}`, updates)
    if (res.success && res.data) {
      setRoadmapFeatures((prev) => prev.map((f) => (f.id === featureId ? res.data! : f)))
    } else {
      setRoadmapFeatures((prev) =>
        prev.map((f) => (f.id === featureId ? { ...f, ...updates } : f))
      )
    }
  }

  const deleteRoadmapFeature = async (featureId: string) => {
    const res = await apiClient.delete(`/api/roadmap/${featureId}`)
    if (res.success) {
      setRoadmapFeatures((prev) => prev.filter((f) => f.id !== featureId))
    } else {
      setRoadmapFeatures((prev) => prev.filter((f) => f.id !== featureId))
    }
  }

  const castRoadmapVote = async (featureId: string, userId: string, interest: "INTERESTED" | "NOT_INTERESTED") => {
    const res = await apiClient.post<RoadmapFeature>(`/api/roadmap/${featureId}/vote`, { userId, interest })
    if (res.success && res.data) {
      setRoadmapFeatures((prev) => prev.map((f) => (f.id === featureId ? res.data! : f)))
    } else {
      setRoadmapFeatures((prev) =>
        prev.map((f) => {
          if (f.id !== featureId) return f
          const existing = f.votes.find((v) => v.userId === userId)
          if (existing) {
            return {
              ...f,
              votes: f.votes.map((v) =>
                v.userId === userId ? { ...v, interest } : v
              ),
            }
          }
          return { ...f, votes: [...f.votes, { userId, interest }] }
        })
      )
    }
  }

  return (
    <AppContext.Provider
      value={{
        accounts,
        transactions,
        goals,
        holdings,
        weddingEvents,
        trips,
        tasks,
        projects,
        wishlist,
        activities,
        // NEXAI v2.2 states
        isLoggedIn,
        isUnlocked,
        customPin,
        setCustomPin,
        currentUser,
        teams,
        featureFlags,
        aiConsents,
        trustedDevices,
        loginHistory,
        activeSessions,
        aiAccessHistory,
        notifications,
        unreadCount,
        aiFeedbackLogs,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        updateAccountBalance,
        addAccount,
        updateAccount,
        deleteAccount,
        addGoal,
        addGoalProgress,
        addGoalMilestone,
        toggleGoalMilestone,
        updateGoal,
        deleteGoal,
        addHolding,
        updateHolding,
        deleteHolding,
        addWeddingEvent,
        addTrip,
        deleteTrip,
        addTripExpense,
        addTripSaving,
        setTripStatus,
        updateTrip,
        addTask,
        updateTaskStatus,
        deleteTask,
        updateTask,
        duplicateTask,
        convertTaskToProject,
        addProject,
        updateProject,
        deleteProject,
        updateProjectProgress,
        addWishlist,
        updateWishlist,
        toggleWishlistPurchased,
        deleteWishlist,
        addActivityLog,
        // NEXAI v2.2 actions
        login,
        loginUser,
        registerUser,
        logout,
        lockScreen,
        unlockScreen,
        updateProfile,
        updateSettings,
        updatePrivacy,
        setFeatureFlag,
        setAIConsent,
        addTeam,
        updateTeam,
        deleteTeam,
        removeTeamMember,
        addTeamMember,
        addFeedback,
        markAllNotificationsAsRead,
        toggleNotificationRead,
        deleteNotification,
        addNotification,
        logAIFeedback,
        // NEXAI Admin v3.0 states & actions
        adminUsers,
        moduleFlags,
        productConfig,
        promptRegistry,
        sharedContents,
        paymentGatewayConfig,
        adminActivityLogs,
        aiUsage,
        aiQuotaModal,
        coupons,
        setModuleFlag,
        updateProductConfig,
        updateAdminUser,
        addAdminUser,
        updatePrompt,
        updateSharedContentStatus,
        updatePaymentGatewayConfig,
        addAdminActivityLog,
        verifyAIQuota,
        incrementAIUsage,
        setAIQuotaModal,
        addCoupon,
        deleteCoupon,
        // NEXAI v3.2 Feedback System
        surveyCampaigns,
        surveySubmissions,
        roadmapFeatures,
        addSurveyCampaign,
        updateSurveyCampaign,
        deleteSurveyCampaign,
        addSurveyQuestion,
        updateSurveyQuestion,
        deleteSurveyQuestion,
        reorderSurveyQuestions,
        submitSurvey,
        deleteSurveySubmission,
        addRoadmapFeature,
        updateRoadmapFeature,
        deleteRoadmapFeature,
        castRoadmapVote,
        // NEXAI v3.3 Testimonial System
        testimonials,
        addTestimonial,
        updateTestimonialStatus,
        updateTestimonial,
        deleteTestimonial,
        getActiveTestimonial,
        // NEXAI v3.4 Campaign Engagement System
        campaigns,
        campaignAnalytics,
        userCampaignInteractions,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        logCampaignView,
        logCampaignStarted,
        logCampaignCompleted,
        setUserCampaignInteraction,
        getActiveCampaigns,
        getNextCampaignForUser,
        hasUserSubmittedForCampaign,
        campaignTypePriority,

        // NEXAI v3.4.1 Testimonial Participation Tracking
        userTestimonialStatuses,
        getUserTestimonialStatus,
        resubmitTestimonial,
        isUserEligibleForCampaign,

        // NEXAI v3.4.2 Scheduled Reminder
        reminderLogs,
        logReminderAction,

        // NEXAI v4.1 Landing Content
        landingContent,
        updateLandingContent,
        updateLandingHero,
        updateLandingFeature,
        addLandingFeature,
        deleteLandingFeature,
        updateLandingPhilosophy,
        updateLandingDeveloper,
        updateLandingDownload,
        updateLandingContact,
        updateLandingFAQ,
        addLandingFAQ,
        deleteLandingFAQ,
        // NEXAI v4.2 Hutang Piutang
        debts,
        addDebt,
        deleteDebt,
        updateDebt,
        payDebt,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
