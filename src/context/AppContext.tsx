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
  { id: "blu", name: "Blu", type: "DIGITAL_SAVINGS", balance: 7500000, institution: "BCB Blu", color: "#1d4ed8" },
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
  { id: "t12", accountId: "dana", category: "Gaji", title: "Bonus Project", amount: 3000000, type: "INCOME", date: "2026-05-15" },
  { id: "t13", accountId: "dana", category: "Freelance", title: "UI Design", amount: 1500000, type: "INCOME", date: "2026-05-20" },
  { id: "t14", accountId: "seabank", category: "Dividen", title: "Dividen Saham", amount: 350000, type: "INCOME", date: "2026-05-25" },
  { id: "t15", accountId: "cash-wallet", category: "Makanan", title: "Sarapan Pagi", amount: 15000, type: "EXPENSE", date: "2026-05-28" },
  { id: "t16", accountId: "dana", category: "Kesehatan", title: "Obat Batuk", amount: 45000, type: "EXPENSE", date: "2026-05-28" },
  { id: "t17", accountId: "dana", category: "Transportasi", title: "Bensin Motor", amount: 50000, type: "EXPENSE", date: "2026-05-29" },
  { id: "t18", accountId: "gopay", category: "Makanan", title: "Bakso Langganan", amount: 25000, type: "EXPENSE", date: "2026-05-30" },
  { id: "t19", accountId: "cash-wallet", category: "Belanja", title: "Alat Tulis", amount: 85000, type: "EXPENSE", date: "2026-05-30" },
  { id: "t20", accountId: "dana", category: "Gaji", title: "Gaji Bulanan", amount: 8500000, type: "INCOME", date: "2026-05-01" },
  { id: "t21", accountId: "dana", category: "Hadiah", title: "Hadiah Ulang Tahun", amount: 500000, type: "INCOME", date: "2026-04-10" },
  { id: "t22", accountId: "cash-wallet", category: "Transportasi", title: "Parkir", amount: 5000, type: "EXPENSE", date: "2026-04-15" },
  { id: "t23", accountId: "dana", category: "Hiburan", title: "Tiket Film", amount: 50000, type: "EXPENSE", date: "2026-04-18" },
  { id: "t24", accountId: "dana", category: "Pendidikan", title: "Kursus Online", amount: 200000, type: "EXPENSE", date: "2026-04-20" },
  { id: "t25", accountId: "dana", category: "Rumah Tangga", title: "Perbaikan Kran", amount: 150000, type: "EXPENSE", date: "2026-04-22" },
]

const initialGoals: Goal[] = [
  { id: "g1", name: "Dana Nikah", targetAmount: 50000000, currentAmount: 18500000, deadline: "2027-12-31", icon: "heart", color: "#ec4899", category: "FINANCIAL" },
  { id: "g2", name: "Dana Laptop", targetAmount: 15000000, currentAmount: 12000000, deadline: "2026-08-31", icon: "monitor", color: "#8b5cf6", category: "FINANCIAL" },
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
  { id: "c3", symbol: "SOL", name: "Solana", assetType: "CRYPTO", quantity: 5, averageBuyPrice: 1200000, currentPrice: 1450000, change24h: 5.8 },
  { id: "c4", symbol: "BNB", name: "BNB", assetType: "CRYPTO", quantity: 0.3, averageBuyPrice: 4500000, currentPrice: 4800000, change24h: 0.8 },
  { id: "s1", symbol: "AAPL", name: "Apple Inc.", assetType: "US_STOCK", quantity: 10, averageBuyPrice: 175000000, currentPrice: 198000000, change24h: 1.5 },
  { id: "s2", symbol: "NVDA", name: "NVIDIA Corporation", assetType: "US_STOCK", quantity: 5, averageBuyPrice: 450000000, currentPrice: 520000000, change24h: 3.2 },
  { id: "s3", symbol: "MSFT", name: "Microsoft Corporation", assetType: "US_STOCK", quantity: 8, averageBuyPrice: 280000000, currentPrice: 310000000, change24h: -0.5 },
  { id: "s4", symbol: "AMZN", name: "Amazon.com Inc.", assetType: "US_STOCK", quantity: 6, averageBuyPrice: 150000000, currentPrice: 165000000, change24h: 0.7 },
]

const initialWeddingEvents: WeddingEvent[] = [
  { id: "w1", personName: "Rian & Susi", eventType: "Pernikahan", eventDate: "2024-02-10", location: "Bandar Lampung", amount: 150000, accountId: "cash-wallet", notes: "Teman SMA" },
  { id: "w2", personName: "Ahmad & Dina", eventType: "Pernikahan", eventDate: "2024-05-12", location: "Metro", amount: 200000, accountId: "cash-wallet", notes: "Teman Kuliah" },
  { id: "w3", personName: "Farel (Anak Pak Joko)", eventType: "Khitanan", eventDate: "2024-06-20", location: "Bandar Lampung", amount: 100000, accountId: "cash-wallet", notes: "Tetangga Rumah" },
  { id: "w4", personName: "Aqiqah Anak Dian", eventType: "Syukuran", eventDate: "2024-09-15", location: "Metro", amount: 150000, accountId: "cash-wallet", notes: "Rekan Kerja" },
  { id: "w5", personName: "Shinta", eventType: "Wisuda", eventDate: "2024-11-25", location: "Yogyakarta", amount: 250000, accountId: "dana", notes: "Sepupu Dekat" },
  { id: "w6", personName: "Doni & Mela", eventType: "Pernikahan", eventDate: "2025-01-10", location: "Bandar Lampung", amount: 150000, accountId: "cash-wallet", notes: "Teman Kantor" },
  { id: "w7", personName: "Rumah Baru Bayu", eventType: "Syukuran", eventDate: "2025-03-10", location: "Bandar Lampung", amount: 200000, accountId: "dana", notes: "Sahabat Lama" },
  { id: "w8", personName: "Keluarga Almarhum Pak RT", eventType: "Lainnya", eventDate: "2025-04-12", location: "Bandar Lampung", amount: 100000, accountId: "cash-wallet", notes: "Duka Cita Tetangga" },
  { id: "w9", personName: "Reza & Amel", eventType: "Pernikahan", eventDate: "2025-05-18", location: "Metro", amount: 150000, accountId: "cash-wallet", notes: "Teman Kuliah" },
  { id: "w10", personName: "Alif (Anak Bu Sri)", eventType: "Khitanan", eventDate: "2025-07-22", location: "Metro", amount: 100000, accountId: "cash-wallet", notes: "Rekan Kerja" },
  { id: "w11", personName: "Eko & Lani", eventType: "Pernikahan", eventDate: "2025-08-08", location: "Jakarta", amount: 500000, accountId: "dana", notes: "Sahabat Kuliah (Geng Kost)" },
  { id: "w12", personName: "Fikri & Tyas", eventType: "Pernikahan", eventDate: "2025-08-20", location: "Bandung", amount: 300000, accountId: "dana", notes: "Teman Kerja Lama" },
  { id: "w13", personName: "Tono & Rina", eventType: "Pernikahan", eventDate: "2025-10-05", location: "Bandung", amount: 300000, accountId: "dana", notes: "Sahabat Masa Kecil" },
  { id: "w14", personName: "Riko", eventType: "Ulang Tahun", eventDate: "2025-12-01", location: "Jakarta", amount: 150000, accountId: "cash-wallet", notes: "Kado Ulang Tahun" },
  { id: "w15", personName: "Budi & Siti", eventType: "Pernikahan", eventDate: "2026-01-15", location: "Bandar Lampung", amount: 150000, accountId: "cash-wallet", notes: "Teman Kuliah" },
  { id: "w16", personName: "Ahmad", eventType: "Wisuda", eventDate: "2026-02-20", location: "Metro", amount: 150000, accountId: "dana", notes: "Teman Organisasi" },
  { id: "w17", personName: "Chelsea", eventType: "Ulang Tahun", eventDate: "2026-04-05", location: "Bandar Lampung", amount: 750000, accountId: "dana", notes: "Kado Spesial Sahabat Dekat" },
  { id: "w18", personName: "Hadi & Febi", eventType: "Pernikahan", eventDate: "2026-05-18", location: "Jakarta", amount: 1000000, accountId: "dana", notes: "Pernikahan Saudara Sepupu" },
]

const initialTrips: Trip[] = [
  { id: "tr1", name: "Bandung 2026", budget: 3000000, spent: 1250000, startDate: "2026-03-10", endDate: "2026-03-13", destination: "Bandung" },
  { id: "tr2", name: "Jakarta 2027", budget: 5000000, spent: 0, startDate: "2027-01-15", endDate: "2027-01-18", destination: "Jakarta" },
  { id: "tr3", name: "Bali 2028", budget: 10000000, spent: 2000000, startDate: "2028-06-20", endDate: "2028-06-25", destination: "Bali" },
]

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

  // NEXAI v2.1 State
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

  addTransaction: (t: Transaction) => void
  updateAccountBalance: (accountId: string, newBalance: number) => void
  addAccount: (a: Account) => void
  removeAccount: (accountId: string) => void

  addGoal: (g: Goal) => void
  addGoalProgress: (goalId: string, amount: number) => void
  addGoalMilestone: (goalId: string, title: string) => void
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void

  addHolding: (h: Holding) => void

  addWeddingEvent: (w: WeddingEvent) => void

  addTrip: (t: Trip) => void
  addTripExpense: (tripId: string, amount: number) => void

  addTask: (task: Task) => void
  updateTaskStatus: (taskId: string, newStatus: Task["status"]) => void
  deleteTask: (taskId: string) => void

  addProject: (project: Project) => void
  updateProjectProgress: (projectId: string, progress: number) => void

  addWishlist: (item: WishlistItem) => void
  toggleWishlistPurchased: (wishlistId: string) => void
  deleteWishlist: (wishlistId: string) => void

  addActivityLog: (log: ActivityLog) => void

  // NEXAI v2.1 Action handlers
  login: (role: "admin" | "user") => void
  logout: () => void
  lockScreen: () => void
  unlockScreen: () => void
  setFeatureFlag: (flag: keyof FeatureFlags, val: boolean) => void
  setAIConsent: (consent: keyof AIConsents, val: boolean) => void
  addTeam: (team: Team) => void
  addTeamMember: (teamId: string, member: TeamMember) => void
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

  // NEXAI v2.1 States
  const [isLoggedIn, setIsLoggedIn] = useState(true)
  const [isUnlocked, setIsUnlocked] = useState(true)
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
    ENABLE_BILLING: false,
    ENABLE_PAYMENT_GATEWAY: false,
    ENABLE_PREMIUM_FEATURES: false,
    ENABLE_TEAMS: false,
    ENABLE_AI_PREMIUM: false,
  })
  const [aiConsents, setAiConsents] = useState<AIConsents>({
    analyzeData: false,
    analyzeFinance: false,
    analyzeGoals: false,
    analyzeTasks: false,
    analyzeWishlist: false,
  })
  const [trustedDevices, setTrustedDevices] = useState<TrustedDevice[]>([
    { id: "dev-1", deviceName: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", lastActive: "Aktif Sekarang", isCurrent: true },
    { id: "dev-2", deviceName: "iPhone 15 Pro (App)", location: "Jakarta, Indonesia", lastActive: "2 jam yang lalu", isCurrent: false },
  ])
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([
    { id: "log-1", timestamp: "2026-06-21 08:30:15", ipAddress: "192.168.1.50", location: "Bandar Lampung", device: "Chrome / Windows", status: "Success" },
    { id: "log-2", timestamp: "2026-06-20 19:45:12", ipAddress: "114.124.180.20", location: "Jakarta", device: "Safari / iOS", status: "Success" },
    { id: "log-3", timestamp: "2026-06-20 19:42:01", ipAddress: "114.124.180.20", location: "Jakarta", device: "Safari / iOS", status: "Failed" },
  ])
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([
    { id: "sess-1", device: "Windows Desktop (Chrome)", location: "Bandar Lampung, Indonesia", ipAddress: "192.168.1.50", startedAt: "2026-06-21 08:30" },
    { id: "sess-2", device: "iPhone 15 Pro", location: "Jakarta, Indonesia", ipAddress: "114.124.180.20", startedAt: "2026-06-21 09:15" },
  ])
  const [aiAccessHistory, setAiAccessHistory] = useState<AIAccessHistoryEntry[]>([
    { id: "ai-1", timestamp: "2026-06-21 10:45", action: "Financial Goal Analysis", accessedData: ["Goals", "Financial Records"] },
    { id: "ai-2", timestamp: "2026-06-20 14:20", action: "Task Breakdown generation", accessedData: ["Tasks", "Projects"] },
  ])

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
    setGoals((prev) => [...prev, { ...g, milestones: [], relatedTasks: [], relatedProjects: [] }])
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

  const addHolding = (h: Holding) => {
    setHoldings((prev) => [...prev, h])
  }

  const addWeddingEvent = (w: WeddingEvent) => {
    setWeddingEvents((prev) => [w, ...prev])
  }

  const addTrip = (t: Trip) => {
    setTrips((prev) => [...prev, t])
  }

  const addTripExpense = (tripId: string, amount: number) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId ? { ...t, spent: t.spent + amount } : t
      )
    )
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

  // NEXAI v2.1 Action handlers
  const login = (role: "admin" | "user") => {
    setIsLoggedIn(true)
    setIsUnlocked(true)
    if (role === "admin") {
      setCurrentUser((prev) => ({ ...prev, name: "Admin NEXAI", email: "admin@nexai.com", username: "admin" }))
    } else {
      setCurrentUser((prev) => ({ ...prev, name: "Imam Ariadi", email: "imam@example.com", username: "imam_ariadi" }))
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
        // NEXAI v2.1 states
        isLoggedIn,
        isUnlocked,
        currentUser,
        teams,
        featureFlags,
        aiConsents,
        trustedDevices,
        loginHistory,
        activeSessions,
        aiAccessHistory,
        addTransaction,
        updateAccountBalance,
        addAccount,
        removeAccount,
        addGoal,
        addGoalProgress,
        addGoalMilestone,
        toggleGoalMilestone,
        addHolding,
        addWeddingEvent,
        addTrip,
        addTripExpense,
        addTask,
        updateTaskStatus,
        deleteTask,
        addProject,
        updateProjectProgress,
        addWishlist,
        toggleWishlistPurchased,
        deleteWishlist,
        addActivityLog,
        // NEXAI v2.1 actions
        login,
        logout,
        lockScreen,
        unlockScreen,
        setFeatureFlag,
        setAIConsent,
        addTeam,
        addTeamMember,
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
