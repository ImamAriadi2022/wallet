"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type { NotificationItem } from "@/types"

interface NotificationsContextType {
  notifications: NotificationItem[]
  unreadCount: number
  markAllNotificationsAsRead: () => Promise<void>
  toggleNotificationRead: (id: string) => Promise<void>
  deleteNotification: (id: string) => Promise<void>
  addNotification: (n: NotificationItem) => Promise<void>
  loadNotifications: () => Promise<void>
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined)

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  const unreadCount = notifications.filter((n) => n.unread).length

  const mapDbNotification = useCallback((n: any): NotificationItem => {
    return {
      id: n.id,
      category: (n.category || "SYSTEM") as any,
      title: n.title,
      description: n.message,
      time: new Date(n.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }),
      unread: !n.isRead,
      metadata: n.metadata || undefined
    }
  }, [])

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiClient.get<any>('/api/notifications?limit=100')
      if (res.success && res.data) {
        const dataArr = Array.isArray(res.data) ? res.data : (res.data.data || [])
        setNotifications(dataArr.map(mapDbNotification))
      }
    } catch (err) {
      console.error("Failed to load notifications:", err)
    }
  }, [mapDbNotification])

  useEffect(() => {
    if (!isLoggedIn) {
      setNotifications([])
      return
    }
    loadNotifications()
  }, [isLoggedIn, loadNotifications])

  const markAllNotificationsAsRead = useCallback(async () => {
    const res = await apiClient.put('/api/notifications/read-all', {})
    if (res.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
    }
  }, [])

  const toggleNotificationRead = useCallback(async (id: string) => {
    const res = await apiClient.put<any>(`/api/notifications/${id}/read`, {})
    if (res.success && res.data) {
      const mapped = mapDbNotification(res.data)
      setNotifications((prev) => prev.map((n) => (n.id === id ? mapped : n)))
    }
  }, [mapDbNotification])

  const deleteNotification = useCallback(async (id: string) => {
    const res = await apiClient.delete(`/api/notifications/${id}`)
    if (res.success) {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }
  }, [])

  const addNotification = useCallback(async (n: NotificationItem) => {
    // Post notification to backend
    const res = await apiClient.post<any>('/api/notifications', {
      title: n.title,
      message: n.description,
      category: n.category,
      type: 'INFO',
      priority: 'MEDIUM',
    })
    if (res.success && res.data) {
      setNotifications((prev) => [mapDbNotification(res.data), ...prev])
    }
  }, [mapDbNotification])

  return (
    <NotificationsContext.Provider
      value={{
        notifications, unreadCount,
        markAllNotificationsAsRead, toggleNotificationRead,
        deleteNotification, addNotification, loadNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider")
  return ctx
}
