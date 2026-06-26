"use client"

import { motion } from "framer-motion"
import { CheckCircle2 } from "lucide-react"
import type { LandingFeature } from "@/types"

const categoryIcons: Record<string, string> = {
  Productivity: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  Finance: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  Collaboration: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  Privacy: "bg-violet-500/10 border-violet-500/20 text-violet-400",
  "AI Assistance": "bg-rose-500/10 border-rose-500/20 text-rose-400",
}

interface Props {
  feature: LandingFeature
  index: number
}

export default function FeatureCard({ feature, index }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 hover:border-violet-500/30 transition-all group"
    >
      <div
        className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${categoryIcons[feature.category] || "bg-violet-600/10 border-violet-500/20 text-violet-400"}`}
      >
        <CheckCircle2 className="w-5 h-5" />
      </div>
      <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
      <p className="text-zinc-400 text-sm leading-relaxed mb-4">{feature.description}</p>
      <ul className="space-y-1.5">
        {feature.benefits.map((b, j) => (
          <li key={j} className="flex items-start gap-2 text-xs text-zinc-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 mt-0.5 shrink-0" />
            {b}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}
