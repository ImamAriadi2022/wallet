import Dexie, { type EntityTable } from "dexie"

export interface StoreEntry {
  key: string
  value: string
  updatedAt: string
}

export class NEXAIDatabase extends Dexie {
  store!: EntityTable<StoreEntry, "key">

  constructor() {
    super("nexai_db")
    this.version(1).stores({
      store: "key",
    })
  }
}

export const db = new NEXAIDatabase()
