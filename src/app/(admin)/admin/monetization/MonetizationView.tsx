"use client"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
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
        <h2 className={cn("text-xl font-black uppercase tracking-wider", colors.text.inverse)}>Monetization Operating Center</h2>
        <p className={cn("text-xs mt-1", colors.text.muted)}>Mengelola coupon diskon, invoice terdaftar, simulasi gateway pembayaran, dan estimasi revenue.</p>
      </div>
      <AdminPaymentGateway mrr={mrr} arr={arr} totalSubscribers={totalSubscribers} adminUsers={adminUsers} />
      <AdminCoupons />
    </div>
  )
}
