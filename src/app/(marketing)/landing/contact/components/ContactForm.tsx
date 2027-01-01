"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Send, CheckCircle2 } from "lucide-react"

export default function ContactForm() {
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-[var(--surface)] border border-[var(--border)] rounded-[18px] p-8 shadow-[var(--shadow-card)]"
    >
      <h3 className="font-semibold text-base mb-6 text-[var(--text-primary)]">Kirim Pesan</h3>
      {sent ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <CheckCircle2 className="w-11 h-11 text-[var(--success)] mb-4" strokeWidth={1.75} />
          <p className="font-semibold text-base text-[var(--text-primary)]">Pesan Terkirim!</p>
          <p className="text-[var(--text-secondary)] text-sm mt-1">Kami akan membalas segera.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Nama</label>
            <input
              type="text"
              placeholder="Nama Anda"
              className="nx-input"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Email</label>
            <input
              type="email"
              placeholder="email@anda.com"
              className="nx-input"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Pesan</label>
            <textarea
              rows={4}
              placeholder="Tulis pesan Anda..."
              className="nx-textarea resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full nx-button-primary py-2.5"
          >
            <Send className="w-4 h-4" strokeWidth={1.75} />
            Kirim Pesan
          </button>
        </form>
      )}
    </motion.div>
  )
}
