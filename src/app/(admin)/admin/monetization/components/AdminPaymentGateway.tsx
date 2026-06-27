"use client"
import { DollarSign, CreditCard } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { PaymentGatewayConfig } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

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
      <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <DollarSign className={cn("w-4 h-4", colors.success.text)} />
          Revenue Projections Simulation
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
            <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Projected MRR</span>
            <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>Rp {(mrr).toLocaleString("id-ID")}</h4>
            <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Recurring SaaS revenue basis</p>
          </div>
          <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
            <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Projected ARR</span>
            <h4 className={cn("text-lg font-black mt-1", colors.success.text)}>Rp {(arr).toLocaleString("id-ID")}</h4>
            <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Projected annual billing with lifetime fees</p>
          </div>
          <div className={cn("p-4", colors.surface.secondary, colors.border.DEFAULT, radius.dialog)}>
            <span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Subscriber Conversion</span>
            <h4 className={cn("text-lg font-black mt-1", colors.text.inverse)}>
              {Math.round(totalSubscribers / adminUsers.length * 100)}%
            </h4>
            <p className={cn("text-[9px] mt-0.5", colors.text.muted)}>Ratio of active paid users</p>
          </div>
        </div>
      </div>

      <div className={cn("p-6 space-y-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider flex items-center gap-2", colors.text.inverse)}>
          <CreditCard className={cn("w-4 h-4", colors.info.text)} />
          Payment Gateway Config (Mock)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: "stripe" as const, name: "Stripe API Integration", disabled: true, note: "Deprecated / Locked" },
            { key: "midtrans" as const, name: "Midtrans Payment Indonesia", disabled: false, note: "Fixed/Active Gateway" },
            { key: "xendit" as const, name: "Xendit Gateway Asia", disabled: true, note: "Deprecated / Locked" },
          ].map((g) => (
            <div key={g.key} className={cn("p-4.5 border space-y-3 transition-colors", radius.dialog,
              g.disabled ? cn("bg-zinc-950/40 border-zinc-900 opacity-60") : cn(colors.surface.secondary, colors.border.DEFAULT)
            )}>
              <div className="flex justify-between items-center">
                <div>
                  <span className={cn("text-xs font-black block", colors.text.inverse)}>{g.name}</span>
                  <span className={cn("text-[8px] font-bold", colors.text.muted)}>{g.note}</span>
                </div>
                <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase tracking-wide", radius.badge,
                  paymentGatewayConfig[g.key] === "ACTIVE"
                    ? cn("bg-emerald-500/10 border border-emerald-500/20", colors.success.text)
                    : paymentGatewayConfig[g.key] === "COMING_SOON"
                    ? cn("bg-violet-500/10 border border-violet-500/20", colors.primary.text)
                    : cn("bg-zinc-800", colors.text.muted)
                )}>
                  {paymentGatewayConfig[g.key]}
                </span>
              </div>

              <select
                value={paymentGatewayConfig[g.key]}
                disabled={g.disabled}
                onChange={(e) => updatePaymentGatewayConfig(g.key, e.target.value as PaymentGatewayConfig[typeof g.key])}
                className={cn("w-full px-2.5 py-1.5 text-[10px] font-bold outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed", colors.background.card, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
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

      <div className={cn("p-6", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider mb-4", colors.text.inverse)}>Billing History Invoices</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={cn("border-b uppercase font-black text-[9px] pb-2", colors.border.DEFAULT, colors.text.muted)}>
                <th className="pb-2">Invoice ID</th>
                <th className="pb-2">User</th>
                <th className="pb-2">Plan</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Date</th>
                <th className="pb-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y font-semibold", colors.border.DEFAULT, colors.text.secondary)}>
              {mockInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td className={cn("py-3 font-bold", colors.text.inverse)}>{inv.id}</td>
                  <td className="py-3">{inv.user}</td>
                  <td className="py-3">
                    <span className={cn("px-2 py-0.5 text-[10px]", "bg-zinc-800 border border-zinc-700", "text-zinc-300", radius.badge)}>
                      {inv.plan}
                    </span>
                  </td>
                  <td className={cn("py-3 font-bold", colors.text.inverse)}>{inv.amount}</td>
                  <td className={cn("py-3", colors.text.muted)}>{inv.date}</td>
                  <td className="py-3 text-right">
                    <span className={cn("px-2 py-0.5 text-[8px] font-black bg-emerald-500/10", colors.success.text, radius.badge)}>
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
