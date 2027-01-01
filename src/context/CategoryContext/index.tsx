"use client"

import React, { createContext, useContext, useState, useCallback, useRef } from "react"
import { FEATURE_VISIBILITY } from "@/shared/constants/featureVisibility"

export type CategoryId = "home" | "finance" | "productivity" | "travel" | "wishlist" | "collaboration" | "settings"

export interface BottomNavItem {
  id: string
  label: string
  href: string
  icon: string
}

export interface CategoryConfig {
  id: CategoryId
  name: string
  description: string
  icon: string
  color: string
  navItems: BottomNavItem[]
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: "finance",
    name: "Finance",
    description: "Keuangan pribadi",
    icon: "Wallet",
    color: "emerald",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "accounts", label: "Accounts", href: "/finance", icon: "Wallet" },
      { id: "transactions", label: "Transactions", href: "/laporan", icon: "ArrowLeftRight" },
      { id: "reports", label: "Reports", href: "/statistik", icon: "BarChart3" },
    ],
  },
  {
    id: "productivity",
    name: "Aktivitas",
    description: "Tasks, Projects & Activity",
    icon: "CheckSquare",
    color: "violet",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "tasks", label: "Tasks", href: "/tasks", icon: "ListTodo" },
      { id: "projects", label: "Projects", href: "/projects", icon: "FileText" },
      { id: "activity", label: "Activity", href: "/activity", icon: "Activity" },
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
  {
    id: "collaboration",
    name: "Collaboration",
    description: "Team & Workspace",
    icon: "Users",
    color: "blue",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "workspace", label: "Workspace", href: "/teams", icon: "Building2" },
      { id: "members", label: "Members", href: "/teams", icon: "Users" },
      { id: "activity", label: "Activity", href: "/activity", icon: "Activity" },
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
  {
    id: "travel",
    name: "Travel",
    description: "Trip & Planning",
    icon: "Plane",
    color: "sky",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "trips", label: "Trips", href: "/travel", icon: "Plane" },
      { id: "budget", label: "Budget", href: "/travel", icon: "Wallet" },
      { id: "places", label: "Places", href: "/travel", icon: "MapPin" },
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
  {
    id: "wishlist",
    name: "Wishlist",
    description: "Impian & Favorit",
    icon: "Gift",
    color: "pink",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "wishlist", label: "Wishlist", href: "/wishlist", icon: "Gift" },
      { id: "collections", label: "Collections", href: "/wishlist", icon: "FolderHeart" },
      { id: "history", label: "History", href: "/wishlist", icon: "Clock" },
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
  {
    id: "settings",
    name: "Pengaturan",
    description: "Konfigurasi & Keamanan",
    icon: "Settings",
    color: "amber",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "profile", label: "Profile", href: "/pengaturan", icon: "User" },
      { id: "security", label: "Security", href: "/pengaturan", icon: "Shield" },
      { id: "theme", label: "Theme", href: "/pengaturan", icon: "Palette" },
      { id: "feedback", label: "Feedback", href: "/pengaturan", icon: "MessageSquareText" },
    ],
  },
]

const VISIBLE_CATEGORIES: CategoryConfig[] = CATEGORIES.filter((cat) => {
  if (cat.id === "finance") return FEATURE_VISIBILITY.finance
  if (cat.id === "productivity") return FEATURE_VISIBILITY.tasks || FEATURE_VISIBILITY.projects || FEATURE_VISIBILITY.activity
  if (cat.id === "collaboration") return FEATURE_VISIBILITY.teams
  if (cat.id === "travel") return FEATURE_VISIBILITY.travel
  if (cat.id === "wishlist") return FEATURE_VISIBILITY.wishlist
  return true
})

function getCategoryById(id: CategoryId): CategoryConfig | undefined {
  return VISIBLE_CATEGORIES.find((c) => c.id === id)
}

interface CategoryContextType {
  activeCategory: CategoryId
  setActiveCategory: (id: CategoryId) => void
  lastCategory: CategoryId | null
  categoryConfig: CategoryConfig | null
  getNavItems: () => BottomNavItem[]
  isInCategoryWorkspace: boolean
  categories: CategoryConfig[]
}

const CategoryContext = createContext<CategoryContextType | null>(null)

export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [activeCategory, setActiveCategoryState] = useState<CategoryId>("home")
  const lastCategoryRef = useRef<CategoryId | null>(null)

  const setActiveCategory = useCallback((id: CategoryId) => {
    if (id !== "home") {
      lastCategoryRef.current = id
    }
    setActiveCategoryState(id)
  }, [])

  const categoryConfig = getCategoryById(activeCategory) ?? null
  const isInCategoryWorkspace = activeCategory !== "home"

  const getNavItems = useCallback(() => {
    if (!categoryConfig) return []
    return categoryConfig.navItems
  }, [categoryConfig])

  return (
    <CategoryContext.Provider
      value={{
        activeCategory,
        setActiveCategory,
        lastCategory: lastCategoryRef.current,
        categoryConfig,
        getNavItems,
        isInCategoryWorkspace,
        categories: VISIBLE_CATEGORIES,
      }}
    >
      {children}
    </CategoryContext.Provider>
  )
}

export function useCategory() {
  const ctx = useContext(CategoryContext)
  if (!ctx) throw new Error("useCategory must be used within CategoryProvider")
  return ctx
}
