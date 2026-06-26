"use client"
import AdminPaymentGateway from "./components/AdminPaymentGateway"
import AdminCoupons from "./components/AdminCoupons"

interface MonetizationViewProps {
  mrr: number
  arr: number
  totalSubscribers: number
  adminUsers: { length: number }
}

export default function MonetizationView({ mrr, arr, totalSubscribers, adminUsers }: MonetizationViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider">Monetization Operating Center</h2>
        <p className="text-xs text-zinc-400 mt-1">Mengelola coupon diskon, invoice terdaftar, simulasi gateway pembayaran, dan estimasi revenue.</p>
      </div>
      <AdminPaymentGateway mrr={mrr} arr={arr} totalSubscribers={totalSubscribers} adminUsers={adminUsers} />
      <AdminCoupons />
    </div>
  )
}
