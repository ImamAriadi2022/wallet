"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type { WishlistItem } from "@/types"

interface WishlistContextType {
  wishlist: WishlistItem[]
  addWishlist: (item: WishlistItem) => Promise<void>
  updateWishlist: (wishlistId: string, updates: Partial<WishlistItem>) => Promise<void>
  toggleWishlistPurchased: (wishlistId: string) => void
  deleteWishlist: (wishlistId: string) => Promise<void>
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])

  const addWishlist = useCallback(async (item: WishlistItem) => {
    const res = await apiClient.post<WishlistItem>('/api/wishlist', item)
    if (res.success && res.data != null) {
      setWishlist((prev) => [res.data as WishlistItem, ...prev])
    }
  }, [])

  const updateWishlist = useCallback(async (wishlistId: string, updates: Partial<WishlistItem>) => {
    const res = await apiClient.put<WishlistItem>(`/api/wishlist/${wishlistId}`, updates)
    if (res.success && res.data != null) {
      setWishlist((prev) => prev.map((w) => (w.id === wishlistId ? res.data as WishlistItem : w)))
    }
  }, [])

  const toggleWishlistPurchased = useCallback((wishlistId: string) => {
    setWishlist((prev) => prev.map((w) => (w.id === wishlistId ? { ...w, isPurchased: !w.isPurchased } : w)))
  }, [])

  const deleteWishlist = useCallback(async (wishlistId: string) => {
    const res = await apiClient.delete(`/api/wishlist/${wishlistId}`)
    if (res.success) {
      setWishlist((prev) => prev.filter((w) => w.id !== wishlistId))
    }
  }, [])

  return (
    <WishlistContext.Provider value={{ wishlist, addWishlist, updateWishlist, toggleWishlistPurchased, deleteWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider")
  return ctx
}
