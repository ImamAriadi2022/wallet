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
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-zinc-900/50 border border-zinc-800/50 rounded-3xl p-8"
    >
      <h3 className="font-bold text-lg mb-6">Kirim Pesan</h3>
      {sent ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-4" />
          <p className="font-bold text-lg">Pesan Terkirim!</p>
          <p className="text-zinc-400 text-sm">Kami akan membalas segera.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Nama</label>
            <input
              type="text"
              placeholder="Nama Anda"
              className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Email</label>
            <input
              type="email"
              placeholder="email@anda.com"
              className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Pesan</label>
            <textarea
              rows={4}
              placeholder="Tulis pesan Anda..."
              className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-colors resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 nx-btn-primary nx-btn-primary-glow text-white px-6 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Kirim Pesan
          </button>
        </form>
      )}
    </motion.div>
  )
}
