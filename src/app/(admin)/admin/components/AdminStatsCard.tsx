"use client"
import type { ReactNode } from "react"

interface AdminStatsCardProps {
  icon: ReactNode
  badge: string
  badgeColor: string
  label: string
  value: string | number
  subtext: string
}

export default function AdminStatsCard({ icon, badge, badgeColor, label, value, subtext }: AdminStatsCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        {icon}
        <span className={`text-[8px] font-black uppercase ${badgeColor} px-1.5 py-0.5 rounded`}>{badge}</span>
      </div>
      <div>
        <span className="text-[9px] uppercase font-black text-zinc-500 tracking-wider">{label}</span>
        <h3 className="text-xl font-black text-white mt-1">{value}</h3>
        <p className="text-[9px] text-zinc-500 mt-1">{subtext}</p>
      </div>
    </div>
  )
}
