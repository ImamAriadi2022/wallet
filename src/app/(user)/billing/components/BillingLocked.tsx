"use client"

import { Lock, Unlock } from "lucide-react"

interface Props {
  onActivate: () => void
}

export default function BillingLocked({ onActivate }: Props) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-full bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 text-violet-400 flex items-center justify-center mb-5 animate-bounce">
        <Lock className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-black text-zinc-900 dark:text-white">Modul Billing (Sistem Pembayaran) Terkunci</h2>
      <p className="text-xs text-zinc-500 dark:text-zinc-450 mt-2 max-w-sm leading-relaxed font-semibold">
        Fitur ini dinonaktifkan secara default oleh sistem Feature Flags monetisasi. Anda dapat mengaktifkannya di sini atau di menu Pengaturan.
      </p>
      <button
        onClick={onActivate}
        className="mt-6 nx-btn-primary nx-btn-primary-glow text-white rounded-xl px-5 py-3 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
      >
        <Unlock className="w-4 h-4" />
        <span>Aktifkan Fitur Billing</span>
      </button>
    </div>
  )
}
