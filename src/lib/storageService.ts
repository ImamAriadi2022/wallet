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
  }

  getItem(key: string): string | null {
    return this.cache.get(key) ?? localStorage.getItem(key)
  }

  setItem(key: string, value: string): void {
    this.cache.set(key, value)
    localStorage.setItem(key, value)
    db.store.put({ key, value, updatedAt: new Date().toISOString() }).catch(console.error)
  }

  removeItem(key: string): void {
    this.cache.delete(key)
    localStorage.removeItem(key)
    db.store.delete(key).catch(console.error)
  }

  clear(): void {
    this.cache.clear()
    const keys = Object.keys(localStorage).filter((k) =>
      k.startsWith(NEXAI_PREFIX)
    )
    for (const key of keys) {
      localStorage.removeItem(key)
    }
    db.store.clear().catch(console.error)
  }
}

export const storageService = new StorageService()
