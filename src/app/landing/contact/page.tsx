"use client"

import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { useState } from "react"
import LandingNavbar from "@/components/landing/LandingNavbar"
import { Mail, MessageCircle, Send, CheckCircle2, Globe, ExternalLink, Camera } from "lucide-react"

export default function LandingContact() {
  const { landingContent } = useApp()
  const { contact } = landingContent
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  const contacts = [
    { icon: <Mail className="w-5 h-5" />, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: <ExternalLink className="w-5 h-5" />, label: "GitHub", value: "github.com/imamariadi", href: contact.github },
    { icon: <Globe className="w-5 h-5" />, label: "LinkedIn", value: "linkedin.com/in/imamariadi", href: contact.linkedin },
    { icon: <Camera className="w-5 h-5" />, label: "Instagram", value: "@imamariadi", href: contact.instagram },
    { icon: <MessageCircle className="w-5 h-5" />, label: "WhatsApp", value: "+62 812-3456-7890", href: contact.whatsapp },
  ]

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <LandingNavbar />
      <main className="pt-16">
        <section className="px-4 py-20 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
              Hubungi Kami
            </h1>
            <p className="text-zinc-400 text-lg">
              Punya pertanyaan, saran, atau ingin berkolaborasi?
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-4">
              {contacts.map((c, i) => (
                <motion.a
                  key={c.label}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4 bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5 hover:border-violet-500/30 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center shrink-0 group-hover:bg-violet-600/20 transition-colors">
                    <div className="text-violet-400">{c.icon}</div>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500 font-medium">{c.label}</p>
                    <p className="text-sm font-bold text-zinc-300 group-hover:text-white transition-colors">{c.value}</p>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Contact Form (mock) */}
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
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-lg shadow-violet-600/20"
                  >
                    <Send className="w-4 h-4" />
                    Kirim Pesan
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  )
}
