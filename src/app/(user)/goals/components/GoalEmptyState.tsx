"use client"

import { AlertCircle } from "lucide-react"

export default function GoalEmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-10 text-zinc-450 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
      <AlertCircle className="w-8 h-8 text-zinc-350 mb-2" />
      <p className="text-xs">Tidak ada sasaran dalam kategori ini.</p>
    </div>
  )
}
