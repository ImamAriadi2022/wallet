import { db } from "./db"

const NEXAI_PREFIX = "nexai_"

class StorageService {
  private cache: Map<string, string | null> = new Map()
  private _ready: boolean = false

  get ready(): boolean {
    return this._ready
  }

  async init(): Promise<void> {
    if (this._ready) return

    try {
      const keys = Object.keys(localStorage).filter((k) =>
        k.startsWith(NEXAI_PREFIX)
      )
      for (const key of keys) {
        const existing = await db.store.get(key)
        if (!existing) {
          const value = localStorage.getItem(key)
          if (value !== null) {
            await db.store.put({ key, value, updatedAt: new Date().toISOString() })
          }
        }
      }

      const allEntries = await db.store.toArray()
      for (const entry of allEntries) {
        this.cache.set(entry.key, entry.value)
      }

      this._ready = true
    } catch (e) {
      console.warn("StorageService init failed:", e)
      this._ready = true
    }
  }

  getItem(key: string): string | null {
    try {
      return this.cache.get(key) ?? localStorage.getItem(key)
    } catch {
      return this.cache.get(key) ?? null
    }
  }

  setItem(key: string, value: string): void {
    this.cache.set(key, value)
    try {
      localStorage.setItem(key, value)
    } catch (e) {
      console.warn("localStorage setItem failed:", e)
    }
    db.store.put({ key, value, updatedAt: new Date().toISOString() }).catch(console.error)
  }

  removeItem(key: string): void {
    this.cache.delete(key)
    try {
      localStorage.removeItem(key)
    } catch (e) {
      console.warn("localStorage removeItem failed:", e)
    }
    db.store.delete(key).catch(console.error)
  }

  clear(): void {
    this.cache.clear()
    try {
      const keys = Object.keys(localStorage).filter((k) =>
        k.startsWith(NEXAI_PREFIX)
      )
      for (const key of keys) {
        localStorage.removeItem(key)
      }
    } catch (e) {
      console.warn("localStorage clear failed:", e)
    }
    db.store.clear().catch(console.error)
  }
}

export const storageService = new StorageService()
