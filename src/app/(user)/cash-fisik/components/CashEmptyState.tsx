"use client"

export default function CashEmptyState({ message }: { message?: string }) {
  return (
    <p className="text-xs text-zinc-400 text-center py-8">
      {message || "Belum ada transaksi"}
    </p>
  )
}
