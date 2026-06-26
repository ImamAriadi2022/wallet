"use client"

import { motion } from "framer-motion"
import { Shield, Lock, Cpu } from "lucide-react"

const trustItems = [
  { icon: <Shield className="w-5 h-5" />, text: "Data tetap di perangkat Anda" },
  { icon: <Lock className="w-5 h-5" />, text: "Admin tidak dapat membaca data pribadi" },
  { icon: <Cpu className="w-5 h-5" />, text: "AI hanya berjalan dengan izin Anda" },
]

export default function TrustMessage() {
  return (
    <section className="px-4 max-w-4xl mx-auto mb-20">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-zinc-900/30 border border-zinc-800/30 rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-violet-400" />
          </div>
          <div className="space-y-3">
            {trustItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-zinc-400">
                <div className="text-violet-400">{item.icon}</div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
