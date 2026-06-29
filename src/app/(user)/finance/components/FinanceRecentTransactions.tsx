"use client"

import { TrendingUp, TrendingDown, Receipt } from "lucide-react"
import { formatCurrency } from "@/lib/formatter"
import type { Account, Transaction } from "@/types"

interface Props {
  transactions: Transaction[]
  accountMap: Map<string, Account>
}

export default function FinanceRecentTransactions({ transactions, accountMap }: Props) {
  return (
    <div className="glass-card rounded-2xl p-5 shadow-sm border border-zinc-200/50 dark:border-zinc-800/80">
      <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
        <Receipt className="w-4 h-4 text-zinc-500" />
        Aktivitas Terbaru
      </h3>
      {transactions.length > 0 ? (
        <div className="space-y-3">
          {transactions.map((t) => {
            const accountName = accountMap.get(t?.accountId || "")?.name || "—"
            return (
              <div key={t.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      t.type === "INCOME"
                        ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                        : t.type === "EXPENSE"
                          ? "bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400"
                          : "bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {t.type === "INCOME" ? (
                      <TrendingUp className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{t.description}</p>
                    <p className="text-[10px] text-zinc-400">{accountName}</p>
                  </div>
                </div>
                <span
                  className={`text-xs font-extrabold ${
                    t.type === "INCOME"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {t.type === "INCOME" ? "+" : "-"}
                  {formatCurrency(t.amount)}
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-zinc-400">
          <Receipt className="w-8 h-8" />
          <p className="text-xs">Belum ada transaksi</p>
        </div>
      )}
    </div>
  )
}
