import type { InstallEventType, InstallEvent } from "@/types"

const STORAGE_KEY = "nexai_install_events"

function getEvents(): InstallEvent[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveEvents(events: InstallEvent[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
  } catch { /* noop */ }
}

export function trackInstallEvent(type: InstallEventType, platform: string, browser: string): void {
  const event: InstallEvent = {
    id: `install-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    platform,
    browser,
    timestamp: new Date().toISOString(),
  }
  const events = getEvents()
  events.push(event)
  saveEvents(events)
}

export function getInstallEvents(): InstallEvent[] {
  return getEvents()
}

export function clearInstallEvents(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY)
  }
}
