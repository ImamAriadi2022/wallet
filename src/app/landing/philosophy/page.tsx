"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import LandingNavbar from "@/components/landing/LandingNavbar"
import { Shield, Lock, Brain, Wifi, Cpu } from "lucide-react"

const iconMap: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-8 h-8" />,
  Shield: <Shield className="w-8 h-8" />,
  Lock: <Lock className="w-8 h-8" />,
  Brain: <Brain className="w-8 h-8" />,
  Wifi: <Wifi className="w-8 h-8" />,
}

export default function LandingPhilosophy() {
  const { landingContent } = useApp()
  const { philosophies } = landingContent

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
              Filosofi NEXAI
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Prinsip-prinsip yang menjadi fondasi setiap baris kode
            </p>
          </motion.div>

          <div className="space-y-12">
            {philosophies.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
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
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
