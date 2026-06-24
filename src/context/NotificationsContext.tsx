"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type { NotificationItem } from "@/types"

interface NotificationsContextType {
  notifications: NotificationItem[]
  unreadCount: number
  markAllNotificationsAsRead: () => Promise<void>
  toggleNotificationRead: (id: string) => Promise<void>
  deleteNotification: (id: string) => Promise<void>
  addNotification: (n: NotificationItem) => Promise<void>
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined)

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])

  const unreadCount = notifications.filter((n) => n.unread).length

  const markAllNotificationsAsRead = useCallback(async () => {
    const res = await apiClient.put('/api/notifications/read-all', {})
    if (res.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
    }
  }, [])

  const toggleNotificationRead = useCallback(async (id: string) => {
    const res = await apiClient.put<NotificationItem>(`/api/notifications/${id}/read`, {})
    if (res.success && res.data) {
      setNotifications((prev) => prev.map((n) => (n.id === id ? res.data! : n)))
    }
  }, [])

  const deleteNotification = useCallback(async (id: string) => {
    const res = await apiClient.delete(`/api/notifications/${id}`)
    if (res.success) {
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    }
  }, [])

  const addNotification = useCallback(async (n: NotificationItem) => {
    const res = await apiClient.post<NotificationItem>('/api/notifications', n)
    if (res.success && res.data) {
      setNotifications((prev) => [res.data!, ...prev])
    }
  }, [])

  return (
    <NotificationsContext.Provider
      value={{
        notifications, unreadCount,
        markAllNotificationsAsRead, toggleNotificationRead,
        deleteNotification, addNotification,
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
