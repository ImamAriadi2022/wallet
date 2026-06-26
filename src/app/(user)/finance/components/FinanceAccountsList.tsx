"use client"

import { motion } from "framer-motion"
import { Wallet } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Account } from "@/types"

interface Props {
  accounts: Account[]
}

export default function FinanceAccountsList({ accounts }: Props) {
  return (
    <motion.div
      variants={{
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } },
      }}
      className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80"
    >
      <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4">Semua Akun</h3>
      {accounts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50 rounded-xl px-4 py-3 border border-zinc-100 dark:border-zinc-800/50"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: a.color || "#7c3aed" }}
                >
                  {a.name?.charAt(0) || "?"}
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{a.name || "—"}</p>
                  <p className="text-[9px] text-zinc-400">{a.institution || "—"}</p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
                {formatCurrency(a.balance || 0)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
          <Wallet className="w-8 h-8" />
          <p className="text-xs">Belum ada akun</p>
        </div>
      )}
    </motion.div>
  )
}
