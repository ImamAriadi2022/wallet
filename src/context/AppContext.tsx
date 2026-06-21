"use client"

import React, { createContext, useContext, useState, ReactNode } from "react"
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

  addTransaction: (t: Transaction) => void
  updateAccountBalance: (accountId: string, newBalance: number) => void
  addAccount: (a: Account) => void
  removeAccount: (accountId: string) => void

  addGoal: (g: Goal) => void
  addGoalProgress: (goalId: string, amount: number) => void
  addGoalMilestone: (goalId: string, title: string) => void
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void
  updateGoal: (goalId: string, updatedGoal: Partial<Goal>) => void

  addHolding: (h: Holding) => void

  addWeddingEvent: (w: WeddingEvent) => void

  addTrip: (t: Trip) => void
  addTripExpense: (tripId: string, amount: number) => void
  
  // v2.2 Travel Savings
  addTripSaving: (tripId: string, amount: number, sourceAccountId: string) => void
  setTripStatus: (tripId: string, status: Trip["status"]) => void
  updateTrip: (tripId: string, updatedTrip: Partial<Trip>) => void

  addTask: (task: Task) => void
  updateTaskStatus: (taskId: string, newStatus: Task["status"]) => void
  deleteTask: (taskId: string) => void
  
  // v2.2 Task CRUD expansions
  updateTask: (taskId: string, updatedTask: Partial<Task>) => void
  duplicateTask: (taskId: string) => void
  convertTaskToProject: (taskId: string) => void

  addProject: (project: Project) => void
  updateProjectProgress: (projectId: string, progress: number) => void

  addWishlist: (item: WishlistItem) => void
  toggleWishlistPurchased: (wishlistId: string) => void
  deleteWishlist: (wishlistId: string) => void

  addActivityLog: (log: ActivityLog) => void

  customPin: string
  setCustomPin: (pin: string) => void

  // NEXAI v2.2 Actions
  login: (role: "admin" | "user") => void
  logout: () => void
  lockScreen: () => void
  unlockScreen: () => void
  setFeatureFlag: (flag: keyof FeatureFlags, val: boolean) => void
  setAIConsent: (consent: keyof AIConsents, val: boolean) => void
  addTeam: (team: Team) => void
  addTeamMember: (teamId: string, member: TeamMember) => void
  
  // v2.2 Notification actions
  markAllNotificationsAsRead: () => void
  toggleNotificationRead: (id: string) => void
  deleteNotification: (id: string) => void
  addNotification: (n: NotificationItem) => void
  
  // v2.2 AI Dataset action
  logAIFeedback: (promptType: string, originalOutput: unknown, revisedOutput: unknown) => void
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
  const [aiAccessHistory] = useState<AIAccessHistoryEntry[]>([
    { id: "ai-1", timestamp: "2026-06-21 10:45", action: "Financial Goal Analysis", accessedData: ["Goals", "Financial Records"] },
    { id: "ai-2", timestamp: "2026-06-20 14:20", action: "Task Breakdown generation", accessedData: ["Tasks", "Projects"] },
  ])
  
  // v2.2 states
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [aiFeedbackLogs, setAiFeedbackLogs] = useState<AIFeedbackLog[]>([])
  
  const unreadCount = notifications.filter((n) => n.unread).length

  const addTransaction = (t: Transaction) => {
    setTransactions((prev) => [t, ...prev])
  }

  const updateAccountBalance = (accountId: string, newBalance: number) => {
    setAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, balance: Math.max(0, newBalance) } : a))
    )
  }

  const addAccount = (a: Account) => {
    setAccounts((prev) => [...prev, a])
  }

  const removeAccount = (accountId: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== accountId))
  }

  const addGoal = (g: Goal) => {
    setGoals((prev) => [...prev, { ...g, milestones: g.milestones || [], relatedTasks: [], relatedProjects: [] }])
  }

  const addGoalProgress = (goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, currentAmount: Math.min(g.currentAmount + amount, g.targetAmount) }
          : g
      )
    )
  }

  const addGoalMilestone = (goalId: string, title: string) => {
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

  const toggleGoalMilestone = (goalId: string, milestoneId: string) => {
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

  const updateGoal = (goalId: string, updatedGoal: Partial<Goal>) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, ...updatedGoal } : g))
    )
  }

  const addHolding = (h: Holding) => {
    setHoldings((prev) => [...prev, h])
  }

  const addWeddingEvent = (w: WeddingEvent) => {
    setWeddingEvents((prev) => [w, ...prev])
  }

  const addTrip = (t: Trip) => {
    setTrips((prev) => [...prev, { ...t, savings: t.savings ?? 0, status: t.status ?? "Saving" }])
  }

  const addTripExpense = (tripId: string, amount: number) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id === tripId) {
          const newSpent = t.spent + amount
          
          // Deduct from trip accumulated savings fund
          const newSavings = Math.max(0, t.savings - amount)
          
          // Add transaction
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
  const addTripSaving = (tripId: string, amount: number, sourceAccountId: string) => {
    // Find target account balance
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

  const setTripStatus = (tripId: string, status: Trip["status"]) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status } : t))
    )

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

  const updateTrip = (tripId: string, updatedTrip: Partial<Trip>) => {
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

  const addTask = (task: Task) => {
    setTasks((prev) => [task, ...prev])
  }

  const updateTaskStatus = (taskId: string, newStatus: Task["status"]) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    )
  }

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  // v2.2 Task CRUD upgrades
  const updateTask = (taskId: string, updatedTask: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updatedTask } : t))
    )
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

  const addProject = (project: Project) => {
    setProjects((prev) => [...prev, project])
  }

  const updateProjectProgress = (projectId: string, progress: number) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, progress: Math.min(100, Math.max(0, progress)) } : p))
    )
  }

  const addWishlist = (item: WishlistItem) => {
    setWishlist((prev) => [item, ...prev])
  }

  const toggleWishlistPurchased = (wishlistId: string) => {
    setWishlist((prev) =>
      prev.map((w) => (w.id === wishlistId ? { ...w, isPurchased: !w.isPurchased } : w))
    )
  }

  const deleteWishlist = (wishlistId: string) => {
    setWishlist((prev) => prev.filter((w) => w.id !== wishlistId))
  }

  const addActivityLog = (log: ActivityLog) => {
    setActivities((prev) => [log, ...prev])
  }

  // NEXAI v2.2 Action handlers
  const login = (role: "admin" | "user") => {
    setIsLoggedIn(true)
    setIsUnlocked(true)
    if (role === "admin") {
      setCurrentUser((prev) => ({ ...prev, name: "Admin NEXAI", email: "admin@nexai.com", username: "admin", plan: "AI Premium" }))
    } else {
      setCurrentUser((prev) => ({ ...prev, name: "Imam Ariadi", email: "imam@example.com", username: "imam_ariadi", plan: "Pro" }))
    }
  }

  const logout = () => {
    setIsLoggedIn(false)
    setIsUnlocked(false)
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

  const addTeam = (team: Team) => {
    setTeams((prev) => [...prev, team])
  }

  const addTeamMember = (teamId: string, member: TeamMember) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, members: [...t.members, member] } : t))
    )
  }

  // v2.2 Notification actions
  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const toggleNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const addNotification = (n: NotificationItem) => {
    setNotifications((prev) => [n, ...prev])
  }

  // v2.2 AI Dataset Feedback logger
  const logAIFeedback = (promptType: string, originalOutput: unknown, revisedOutput: unknown) => {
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

    addActivityLog({
      id: `act-ai-fb-${Date.now()}`,
      type: "TASK",
      title: "Umpan Balik AI Disimpan",
      description: `Menyimpan data koreksi pengguna untuk model kapabilitas '${promptType}'.`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
    })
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
        updateAccountBalance,
        addAccount,
        removeAccount,
        addGoal,
        addGoalProgress,
        addGoalMilestone,
        toggleGoalMilestone,
        updateGoal,
        addHolding,
        addWeddingEvent,
        addTrip,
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
        updateProjectProgress,
        addWishlist,
        toggleWishlistPurchased,
        deleteWishlist,
        addActivityLog,
        // NEXAI v2.2 actions
        login,
        logout,
        lockScreen,
        unlockScreen,
        setFeatureFlag,
        setAIConsent,
        addTeam,
        addTeamMember,
        markAllNotificationsAsRead,
        toggleNotificationRead,
        deleteNotification,
        addNotification,
        logAIFeedback,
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
