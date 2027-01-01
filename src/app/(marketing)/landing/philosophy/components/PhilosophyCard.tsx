"use client"

import { motion } from "framer-motion"
import { Shield, Lock, Brain, Wifi, Cpu } from "lucide-react"
import type { LandingPhilosophy } from "@/types"

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-5 h-5" strokeWidth={1.75} />,
  Shield: <Shield className="w-5 h-5" strokeWidth={1.75} />,
  Lock: <Lock className="w-5 h-5" strokeWidth={1.75} />,
  Brain: <Brain className="w-5 h-5" strokeWidth={1.75} />,
  Wifi: <Wifi className="w-5 h-5" strokeWidth={1.75} />,
}

interface Props {
  philosophy: LandingPhilosophy
  index: number
}

export default function PhilosophyCard({ philosophy: p, index }: Props) {
  return (
    <motion.div
      key={p.id}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.18 }}
      className="flex gap-4 items-start bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="w-11 h-11 rounded-[10px] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center shrink-0">
        {iconMap[p.icon] || <Shield className="w-5 h-5" strokeWidth={1.75} />}
      </div>
      <div>
        <h2 className="text-[17px] font-semibold text-[var(--text-primary)] mb-1 leading-snug">
          {p.title}
        </h2>
        <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed">
          {p.description}
        </p>
      </div>
    </motion.div>
  )
}
