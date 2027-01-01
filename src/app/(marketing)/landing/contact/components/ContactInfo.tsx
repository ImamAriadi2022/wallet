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
    <div className="space-y-3">
      {contacts.map((c, i) => (
        <motion.a
          key={c.label}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-4 bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 hover:bg-[var(--surface-secondary)] hover:border-[var(--separator)] transition-colors shadow-[var(--shadow-card)] group"
        >
          <div className="w-10 h-10 rounded-[10px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <div className="text-[var(--accent)]">{c.icon}</div>
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)] font-medium">{c.label}</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">{c.value}</p>
          </div>
        </motion.a>
      ))}
    </div>
  )
}
