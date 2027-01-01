"use client"

import { motion } from "framer-motion"
import { CheckCircle2 } from "lucide-react"
import type { LandingFeature } from "@/types"

const categoryIcons: Record<string, string> = {
  Productivity: "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--success)]",
  Finance: "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--info)]",
  Collaboration: "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--warning)]",
  Privacy: "bg-[var(--accent-subtle)] border-[var(--border)] text-[var(--accent)]",
  "AI Assistance": "bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--danger)]",
}

interface Props {
  feature: LandingFeature
  index: number
}

export default function FeatureCard({ feature, index }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04 }}
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-6 shadow-[var(--shadow-card)] hover:border-[var(--separator)] transition-colors"
    >
      <div
        className={`w-10 h-10 rounded-[10px] border flex items-center justify-center mb-4 ${categoryIcons[feature.category] || "bg-[var(--accent-subtle)] border-[var(--border)] text-[var(--accent)]"}`}
      >
        <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <h3 className="font-semibold text-base mb-2 text-[var(--text-primary)]">{feature.title}</h3>
      <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4">{feature.description}</p>
      <ul className="space-y-1.5">
        {feature.benefits.map((b, j) => (
          <li key={j} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent)] mt-0.5 shrink-0" strokeWidth={1.75} />
            {b}
          </li>
        ))}
      </ul>
    </motion.div>
  )
}
