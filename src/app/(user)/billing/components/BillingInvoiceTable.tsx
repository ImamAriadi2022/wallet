"use client"

import { Download } from "lucide-react"

interface Invoice {
  id: string
  date: string
  amount: string
  status: string
}

interface Props {
  invoices: Invoice[]
}

export default function BillingInvoiceTable({ invoices }: Props) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
      <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Riwayat Pembayaran & Invoice</h3>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-450 font-black uppercase text-[10px] tracking-wider pb-3">
              <th className="pb-3">Nomor Invoice</th>
              <th className="pb-3">Tanggal Tagihan</th>
              <th className="pb-3">Total Bayar</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right">Unduh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors">
                <td className="py-3.5 text-zinc-900 dark:text-white">{inv.id}</td>
                <td className="py-3.5 text-zinc-550 dark:text-zinc-400">{inv.date}</td>
                <td className="py-3.5 text-zinc-900 dark:text-white font-bold">{inv.amount}</td>
                <td className="py-3.5">
                  <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide">
                    {inv.status}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <button
                    onClick={() => alert(`Invoice ${inv.id} sedang didownload (Simulasi PDF)`)}
                    className="text-violet-600 dark:text-violet-400 hover:text-violet-500 inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
