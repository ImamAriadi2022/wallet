"use client"

import { Check } from "lucide-react"

interface Props {
  message: string
}

export default function CampaignEmptyState({ message }: Props) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
      <Check className="w-8 h-8 text-emerald-500 mx-auto" />
      <p className="text-xs text-zinc-500 font-bold">{message}</p>
    </div>
  )
}
