"use client"

import { motion } from "framer-motion"
import { Shield, Lock, Brain, Wifi, Cpu } from "lucide-react"
import type { LandingPhilosophy } from "@/types"

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-8 h-8" />,
  Shield: <Shield className="w-8 h-8" />,
  Lock: <Lock className="w-8 h-8" />,
  Brain: <Brain className="w-8 h-8" />,
  Wifi: <Wifi className="w-8 h-8" />,
}

interface Props {
  philosophy: LandingPhilosophy
  index: number
}

export default function PhilosophyCard({ philosophy: p, index }: Props) {
  return (
    <motion.div
      key={p.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="flex gap-6 items-start"
    >
      <div className="w-16 h-16 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0">
        <div className="text-violet-400">{iconMap[p.icon] || <Shield className="w-8 h-8" />}</div>
      </div>
      <div>
        <h2 className="text-2xl font-black mb-3">{p.title}</h2>
        <p className="text-zinc-400 leading-relaxed">{p.description}</p>
      </div>
    </motion.div>
  )
}
