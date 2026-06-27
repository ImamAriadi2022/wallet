"use client"

import React from "react"
import Link from "next/link"
import { ShieldCheck, Heart } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { typography } from "@/design-system/desktop/user/theme/typography"

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <span className={cn(typography.body.medium, colors.text.primary, "font-black")}>NEXAI</span>
            </div>
            <p className={cn(colors.text.secondary, "text-[11px] font-semibold leading-relaxed")}>
              Privacy First. AI Powered. User Owned Data.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-2">
            <h4 className={cn(colors.text.secondary, "text-[10px] font-black uppercase tracking-wider")}>Privacy</h4>
            <div className="flex flex-col gap-1.5">
              <Link href="/trust" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                Trust Center
              </Link>
              <Link href="/trust?section=encryption" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                End-to-End Encryption
              </Link>
              <Link href="/trust?section=data-flow" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                Data Ownership
              </Link>
            </div>
          </div>

          {/* Resources */}
          <div className="space-y-2">
            <h4 className={cn(colors.text.secondary, "text-[10px] font-black uppercase tracking-wider")}>Resources</h4>
            <div className="flex flex-col gap-1.5">
              <Link href="/trust?section=faq" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                FAQ Privasi
              </Link>
              <Link href="/pengaturan" className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                Pengaturan Privasi
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className={cn(colors.text.muted, "text-[10px] font-semibold")}>
            &copy; {new Date().getFullYear()} NEXAI. Dibangun dengan prinsip Privacy First.
          </p>
          <div className={cn(colors.text.muted, "flex items-center gap-1 text-[10px] font-semibold")}>
            <Heart className="w-3 h-3 text-red-400" />
            Data Anda adalah milik Anda
          </div>
        </div>
      </div>
    </footer>
  )
}
