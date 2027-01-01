"use client"
import React from "react"
import { Plus, Trash2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { Coupon } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

export default function AdminCoupons() {
  const { coupons, addCoupon, deleteCoupon } = useApp()
  const [newCouponCode, setNewCouponCode] = React.useState("")
  const [newCouponDiscount, setNewCouponDiscount] = React.useState("10")
  const [newCouponExpiry, setNewCouponExpiry] = React.useState("")

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCouponCode.trim()) return

    const newCoupon: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      discountPercent: Number(newCouponDiscount) || 10,
      expiryDate: newCouponExpiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      usageCount: 0,
      status: "ACTIVE",
    }

    addCoupon(newCoupon)
    setNewCouponCode("")
    setNewCouponExpiry("")
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className={cn("p-6 space-y-4", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider", colors.text.inverse)}>Coupon Code Directory</h3>

        <div className="divide-y divide-[var(--border)]">
          {coupons.map((c) => (
            <div key={c.code} className="py-3.5 flex items-center justify-between text-xs">
              <div>
                <span className={cn("font-extrabold px-2 py-1 font-mono text-[10px]", colors.text.inverse, "bg-[var(--surface-secondary)] border border-[var(--border)]", radius.button)}>
                  {c.code}
                </span>
                <span className={cn("ml-2 font-bold", "text-[var(--text-tertiary)]")}>{c.discountPercent}% discount</span>
              </div>

              <div className="flex items-center gap-3">
                <span className={cn("px-1.5 py-0.5 text-[8px] font-black uppercase", radius.badge,
                  c.status === "ACTIVE"
                    ? cn("bg-emerald-500/10", colors.success.text)
                    : cn("bg-[var(--surface-secondary)]", colors.text.muted)
                )}>
                  {c.status}
                </span>

                <button
                  onClick={() => deleteCoupon(c.code)}
                  className={cn("p-1.5 transition-colors outline-none", colors.danger.text, "hover:text-red-300", "bg-[var(--surface-secondary)] hover:bg-zinc-750", radius.button)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={cn("p-6 space-y-4", colors.surface.DEFAULT, colors.border.DEFAULT, radius.dialog, shadows.card)}>
        <h3 className={cn("text-xs font-black uppercase tracking-wider", colors.text.inverse)}>Create Promotional Coupon</h3>

        <form onSubmit={handleCreateCoupon} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Coupon Code</label>
              <input
                type="text"
                placeholder="e.g. SUMMER50"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
              />
            </div>
            <div className="space-y-1">
              <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Discount (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={newCouponDiscount}
                onChange={(e) => setNewCouponDiscount(e.target.value)}
                className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className={cn("text-[9px] font-black uppercase tracking-wider", colors.text.muted)}>Expiry Date</label>
            <input
              type="date"
              value={newCouponExpiry}
              onChange={(e) => setNewCouponExpiry(e.target.value)}
              className={cn("w-full px-3 py-2 text-xs font-bold outline-none", colors.background.secondary, colors.border.DEFAULT, radius.input, colors.text.inverse, colors.border.focus)}
            />
          </div>

          <button
            type="submit"
            className={cn("w-full py-2.5 text-xs font-bold transition-all flex items-center justify-center gap-1.5", colors.success.bg, colors.success.hover, colors.text.inverse, radius.button, shadows.md)}
          >
            <Plus className="w-4 h-4" />
            Tambah Kupon Baru
          </button>
        </form>
      </div>
    </div>
  )
}
