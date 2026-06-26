"use client"
import React from "react"
import { Plus, Trash2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import type { Coupon } from "@/types"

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
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Coupon Code Directory</h3>

        <div className="divide-y divide-zinc-800">
          {coupons.map((c) => (
            <div key={c.code} className="py-3.5 flex items-center justify-between text-xs">
              <div>
                <span className="font-extrabold text-white bg-zinc-800 border border-zinc-700 px-2 py-1 rounded-xl font-mono text-[10px]">
                  {c.code}
                </span>
                <span className="text-zinc-550 ml-2 font-bold">{c.discountPercent}% discount</span>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                  c.status === "ACTIVE"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-zinc-800 text-zinc-500"
                }`}>
                  {c.status}
                </span>

                <button
                  onClick={() => deleteCoupon(c.code)}
                  className="text-red-400 hover:text-red-300 p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 transition-colors outline-none"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Create Promotional Coupon</h3>

        <form onSubmit={handleCreateCoupon} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Coupon Code</label>
              <input
                type="text"
                placeholder="e.g. SUMMER50"
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Discount (%)</label>
              <input
                type="number"
                min="1"
                max="100"
                value={newCouponDiscount}
                onChange={(e) => setNewCouponDiscount(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Expiry Date</label>
            <input
              type="date"
              value={newCouponExpiry}
              onChange={(e) => setNewCouponExpiry(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Tambah Kupon Baru
          </button>
        </form>
      </div>
    </div>
  )
}
