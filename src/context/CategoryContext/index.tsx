"use client"

import React, { createContext, useContext, useState, useCallback, useRef } from "react"

export type CategoryId = "home" | "finance" | "productivity" | "travel" | "wishlist" | "privacy" | "collaboration" | "agenda"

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
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
  {
    id: "productivity",
    name: "Productivity",
    description: "Task, Notes & Wishlist",
    icon: "CheckSquare",
    color: "violet",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "tasks", label: "Tasks", href: "/tasks", icon: "ListTodo" },
      { id: "wishlist", label: "Wishlist", href: "/wishlist", icon: "Gift" },
      { id: "notes", label: "Notes", href: "/projects", icon: "FileText" },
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
    id: "privacy",
    name: "Privacy",
    description: "Vault & Passwords",
    icon: "Shield",
    color: "rose",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "vault", label: "Vault", href: "/pengaturan", icon: "Shield" },
      { id: "passwords", label: "Passwords", href: "/pengaturan", icon: "Key" },
      { id: "secure-notes", label: "Secure Notes", href: "/projects", icon: "FileLock" },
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
    id: "agenda",
    name: "Agenda",
    description: "Calendar & Reminder",
    icon: "Calendar",
    color: "amber",
    navItems: [
      { id: "home", label: "Home", href: "/workspace", icon: "LayoutDashboard" },
      { id: "calendar", label: "Calendar", href: "/kalender", icon: "Calendar" },
      { id: "timeline", label: "Timeline", href: "/activity", icon: "Timeline" },
      { id: "reminder", label: "Reminder", href: "/notifications", icon: "Bell" },
      { id: "settings", label: "Settings", href: "/pengaturan", icon: "Settings" },
    ],
  },
]

function getCategoryById(id: CategoryId): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.id === id)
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
        categories: CATEGORIES,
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
