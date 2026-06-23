"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import LandingNavbar from "@/components/landing/LandingNavbar"
import { CheckCircle2 } from "lucide-react"

const categoryIcons: Record<string, string> = {
  Productivity: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  Finance: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  Collaboration: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  Privacy: "bg-violet-500/10 border-violet-500/20 text-violet-400",
  "AI Assistance": "bg-rose-500/10 border-rose-500/20 text-rose-400",
}

const categoryLabels = ["Productivity", "Finance", "Collaboration", "Privacy", "AI Assistance"]

export default function LandingFeatures() {
  const { landingContent } = useApp()
  const { features } = landingContent

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
              Semua Fitur NEXAI
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Dari produktivitas hingga kecerdasan buatan, semua dalam satu platform
            </p>
          </motion.div>

          {categoryLabels.map((cat) => {
            const catFeatures = features.filter((f) => f.category === cat)
            if (catFeatures.length === 0) return null
            return (
              <div key={cat} className="mb-20">
                <h2 className="text-2xl font-black mb-8 text-zinc-300">{cat}</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {catFeatures.map((f, i) => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 hover:border-violet-500/30 transition-all group"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${categoryIcons[f.category] || "bg-violet-600/10 border-violet-500/20 text-violet-400"}`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                      <p className="text-zinc-400 text-sm leading-relaxed mb-4">{f.description}</p>
                      <ul className="space-y-1.5">
                        {f.benefits.map((b, j) => (
                          <li key={j} className="flex items-start gap-2 text-xs text-zinc-500">
                            <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 mt-0.5 shrink-0" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              </div>
            )
          })}
        </section>
      </main>
    </div>
  )
}
