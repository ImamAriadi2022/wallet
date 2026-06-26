"use client"

import { motion } from "framer-motion"
import { Mail, ExternalLink, Globe, Camera, MessageCircle } from "lucide-react"

interface ContactItem {
  icon: React.ReactNode
  label: string
  value: string
  href: string
}

interface Props {
  email: string
  github: string
  linkedin: string
  instagram: string
  whatsapp: string
}

export default function ContactInfo({ email, github, linkedin, instagram, whatsapp }: Props) {
  const contacts: ContactItem[] = [
    { icon: <Mail className="w-5 h-5" />, label: "Email", value: email, href: `mailto:${email}` },
    { icon: <ExternalLink className="w-5 h-5" />, label: "GitHub", value: "github.com/imamariadi", href: github },
    { icon: <Globe className="w-5 h-5" />, label: "LinkedIn", value: "linkedin.com/in/imamariadi", href: linkedin },
    { icon: <Camera className="w-5 h-5" />, label: "Instagram", value: "@imamariadi", href: instagram },
    { icon: <MessageCircle className="w-5 h-5" />, label: "WhatsApp", value: "+62 812-3456-7890", href: whatsapp },
  ]

  return (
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
  )
}
