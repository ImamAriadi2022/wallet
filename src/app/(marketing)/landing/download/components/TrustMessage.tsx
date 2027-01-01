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
    <section className="px-4 sm:px-6 max-w-4xl mx-auto mb-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-6 sm:p-8 shadow-[var(--shadow-card)]"
      >
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-11 h-11 rounded-[10px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
          </div>
          <div className="space-y-3">
            {trustItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                <div className="text-[var(--accent)]">{item.icon}</div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
