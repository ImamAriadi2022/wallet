"use client"
import { DollarSign, CreditCard } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { PaymentGatewayConfig } from "@/types"

interface AdminPaymentGatewayProps {
  mrr: number
  arr: number
  totalSubscribers: number
  adminUsers: { length: number }
}

export default function AdminPaymentGateway({ mrr, arr, totalSubscribers, adminUsers }: AdminPaymentGatewayProps) {
  const { paymentGatewayConfig, updatePaymentGatewayConfig } = useApp()

  const mockInvoices: { id: string; user: string; plan: string; amount: string; date: string; status: string }[] = []

  return (
    <>
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          Revenue Projections Simulation
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
            <span className="text-[9px] uppercase font-black text-zinc-500">Projected MRR</span>
            <h4 className="text-lg font-black text-white mt-1">Rp {(mrr).toLocaleString("id-ID")}</h4>
            <p className="text-[9px] text-zinc-500 mt-0.5">Recurring SaaS revenue basis</p>
          </div>
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
            <span className="text-[9px] uppercase font-black text-zinc-500">Projected ARR</span>
            <h4 className="text-lg font-black text-emerald-400 mt-1">Rp {(arr).toLocaleString("id-ID")}</h4>
            <p className="text-[9px] text-zinc-500 mt-0.5">Projected annual billing with lifetime fees</p>
          </div>
          <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
            <span className="text-[9px] uppercase font-black text-zinc-500">Subscriber Conversion</span>
            <h4 className="text-lg font-black text-white mt-1">
              {Math.round(totalSubscribers / adminUsers.length * 100)}%
            </h4>
            <p className="text-[9px] text-zinc-500 mt-0.5">Ratio of active paid users</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
        <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-blue-400" />
          Payment Gateway Config (Mock)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: "stripe" as const, name: "Stripe API Integration", disabled: true, note: "Deprecated / Locked" },
            { key: "midtrans" as const, name: "Midtrans Payment Indonesia", disabled: false, note: "Fixed/Active Gateway" },
            { key: "xendit" as const, name: "Xendit Gateway Asia", disabled: true, note: "Deprecated / Locked" },
          ].map((g) => (
            <div key={g.key} className={`p-4.5 border rounded-2xl space-y-3 transition-colors ${
              g.disabled ? "bg-zinc-950/40 border-zinc-900 opacity-60" : "bg-zinc-950 border-zinc-800"
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs font-black text-white block">{g.name}</span>
                  <span className="text-[8px] text-zinc-500 font-bold">{g.note}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wide ${
                  paymentGatewayConfig[g.key] === "ACTIVE"
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    : paymentGatewayConfig[g.key] === "COMING_SOON"
                    ? "bg-violet-500/10 border border-violet-500/20 text-violet-400"
                    : "bg-zinc-800 text-zinc-500"
                }`}>
                  {paymentGatewayConfig[g.key]}
                </span>
              </div>

              <select
                value={paymentGatewayConfig[g.key]}
                disabled={g.disabled}
                onChange={(e) => updatePaymentGatewayConfig(g.key, e.target.value as PaymentGatewayConfig[typeof g.key])}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-[10px] font-bold text-white outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="OFF">OFF</option>
                <option value="COMING_SOON">COMING SOON</option>
                <option value="PLANNED">PLANNED</option>
                <option value="ACTIVE">ACTIVE</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-xs font-black text-white uppercase tracking-wider mb-4">Billing History Invoices</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 uppercase font-black text-[9px] pb-2">
                <th className="pb-2">Invoice ID</th>
                <th className="pb-2">User</th>
                <th className="pb-2">Plan</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Date</th>
                <th className="pb-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 font-semibold text-zinc-400">
              {mockInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 font-bold text-white">{inv.id}</td>
                  <td className="py-3">{inv.user}</td>
                  <td className="py-3">
                    <span className="bg-zinc-800 border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded text-[10px]">
                      {inv.plan}
                    </span>
                  </td>
                  <td className="py-3 font-bold text-white">{inv.amount}</td>
                  <td className="py-3 text-zinc-500">{inv.date}</td>
                  <td className="py-3 text-right">
                    <span className="px-2 py-0.5 rounded text-[8px] font-black bg-emerald-500/10 text-emerald-400">
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
