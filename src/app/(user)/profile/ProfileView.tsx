"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { User, Mail, HardDrive, Smartphone, MapPin, Clock, Calendar, CheckCircle2, Target, PiggyBank, Star, MessageSquareQuote } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import { gradients } from "@/design-system/shared/tokens"
import { Badge, StatCard, PageHeader, EmptyState, ProgressBar } from "@/components/user"

export default function ProfileView() {
  const { currentUser, trustedDevices, tasks, goals, accounts, getUserTestimonialStatus } = useApp()

  const testimonialStatus = getUserTestimonialStatus(currentUser.username)

  const completedTasksCount = tasks.filter((t) => t.status === "Done").length
  const completedGoalsCount = goals.filter((g) => g.currentAmount >= g.targetAmount).length
  const totalSavings = accounts
    .filter((a) => a.type === "DIGITAL_SAVINGS" || a.id === "seabank" || a.id === "jago" || a.id === "blu")
    .reduce((sum, a) => sum + a.balance, 0)

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num)
  }

  const usedStorage = 3.7
  const totalStorage = currentUser.plan === "Pro" ? 20 : currentUser.plan === "AI Premium" ? 100 : 5
  const storagePercentage = (usedStorage / totalStorage) * 100

  const testimonialBadge = () => {
    if (testimonialStatus === "PUBLISHED") return { label: "Kontributor NEXAI", variant: "success" as const, icon: <Star className="w-3.5 h-3.5 fill-current" /> }
    if (testimonialStatus === "REJECTED") return { label: "Testimoni Ditolak", variant: "danger" as const, icon: <MessageSquareQuote className="w-3.5 h-3.5" /> }
    if (testimonialStatus === "SUBMITTED" || testimonialStatus === "ARCHIVED") return { label: "Testimoni Terkirim", variant: "warning" as const, icon: <MessageSquareQuote className="w-3.5 h-3.5" /> }
    return null
  }

  const badge = testimonialBadge()

  return (
    <div className={cn("pb-10", spacingGapSection)}>
      <PageHeader
        title="Profil Pengguna"
        subtitle="Kelola data personal, lisensi, dan perangkat terhubung."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">

        {/* Left: Avatar & Bio */}
        <div className={cn("lg:col-span-1 flex flex-col items-center text-center relative overflow-hidden", colors.background.card, colors.border.DEFAULT, radius["3xl"], spacingPaddingLg, shadows.card)}>
          <div className={cn("absolute top-0 inset-x-0 h-24 opacity-10 dark:opacity-20", gradients.primary)} />

          <div className={cn("w-24 h-24 relative mt-6 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg border-4", gradients.primary, radius.avatar, colors.border.DEFAULT)}>
            {currentUser.avatar}
          </div>

          <h2 className={cn(typography.title.large, colors.text.primary, "mt-4 font-black")}>{currentUser.name}</h2>

          <span className={cn("text-xs font-bold px-3 py-1 mt-1.5 border", colors.accent.purple.soft, radius.badge)}>
            Plan: {currentUser.plan}
          </span>

          {badge && (
            <Badge variant={badge.variant} size="md" className="mt-1.5 gap-1.5">
              {badge.icon}
              {badge.label}
            </Badge>
          )}

          <p className={cn(typography.body.small, colors.text.secondary, "mt-4 leading-relaxed font-medium max-w-xs")}>
            &ldquo;{currentUser.bio}&rdquo;
          </p>

          <div className={cn("w-full my-5 border-t", colors.border.light)} />

          <div className={cn("w-full space-y-3.5 text-left", typography.label.large, colors.text.secondary)}>
            <div className="flex items-center gap-2.5">
              <User className={cn("w-4 h-4", colors.text.muted)} />
              <span>@{currentUser.username}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className={cn("w-4 h-4", colors.text.muted)} />
              <span className="truncate">{currentUser.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className={cn("w-4 h-4", colors.text.muted)} />
              <span>Bergabung Juni 2026</span>
            </div>
          </div>
        </div>

        {/* Right: Storage & Stats */}
        <div className="lg:col-span-2 space-y-6">

          {/* Activity summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard
              icon={<CheckCircle2 className="w-5 h-5" />}
              label="Tugas Selesai"
              value={String(completedTasksCount)}
              variant="primary"
            />
            <StatCard
              icon={<Target className="w-5 h-5" />}
              label="Goal Tercapai"
              value={String(completedGoalsCount)}
              variant="success"
            />
            <StatCard
              icon={<PiggyBank className="w-5 h-5" />}
              label="Tabungan Aktif"
              value={formatIDR(totalSavings)}
              variant="warning"
            />
          </div>

          {/* Storage Usage Card */}
          <div className={cn(colors.background.card, colors.border.DEFAULT, radius["3xl"], "p-6", shadows.card)}>
            <div className="flex items-center gap-3 mb-4">
              <div className={cn("w-8 h-8 flex items-center justify-center", colors.surface.secondary, colors.text.secondary, radius.lg)}>
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <h3 className={cn(typography.title.medium, colors.text.primary, "font-bold")}>Penyimpanan Akun (Cloud Storage)</h3>
                <p className={cn(typography.timestamp, colors.text.muted, "mt-0.5")}>Digunakan untuk menyimpan tasks, file proyek, dan riwayat keuangan.</p>
              </div>
            </div>

            <ProgressBar
              value={usedStorage}
              max={totalStorage}
              size="md"
              variant="primary"
              showLabel
              label={`${usedStorage} GB terpakai`}
            />
            <p className={cn(typography.timestamp, colors.text.muted, "mt-2")}>
              Persentase pemakaian: <span className={cn("font-semibold", colors.primary.text)}>{storagePercentage.toFixed(1)}%</span>
            </p>
          </div>

          {/* Connected/Trusted Devices Card */}
          <div className={cn(colors.background.card, colors.border.DEFAULT, radius["3xl"], "p-6", shadows.card)}>
            <div className="flex items-center gap-3 mb-4">
              <div className={cn("w-8 h-8 flex items-center justify-center", colors.surface.secondary, colors.text.secondary, radius.lg)}>
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className={cn(typography.title.medium, colors.text.primary, "font-bold")}>Perangkat Terpercaya ({trustedDevices.length})</h3>
                <p className={cn(typography.timestamp, colors.text.muted, "mt-0.5")}>Sesi aktif Anda pada perangkat yang disetujui.</p>
              </div>
            </div>

            {trustedDevices.length === 0 ? (
              <EmptyState
                icon={<Smartphone className="w-8 h-8" />}
                title="Belum ada perangkat"
                message="Tambahkan perangkat tepercaya untuk mengakses akun Anda dengan aman."
              />
            ) : (
              <div className="space-y-3.5">
                {trustedDevices.map((dev) => (
                  <div
                    key={dev.id}
                    className={cn("flex items-center justify-between p-3.5 border", colors.surface.secondary, colors.border.light, radius.xl)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("w-9 h-9 flex items-center justify-center", "bg-zinc-200 dark:bg-zinc-800", colors.text.secondary, radius.full)}>
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={cn(typography.label.large, colors.text.primary, "font-bold")}>{dev.deviceName}</span>
                          {dev.isCurrent && (
                            <Badge variant="success" size="sm">Sesi Ini</Badge>
                          )}
                        </div>
                        <div className={cn("flex items-center gap-3 mt-0.5", typography.timestamp, colors.text.muted)}>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {dev.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {dev.lastActive}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!dev.isCurrent && (
                      <button className={cn("text-[10px] font-bold px-2 py-1 border transition-colors", colors.danger.text, `hover:${colors.danger.text}`, colors.danger.light, colors.danger.border, radius.lg)}>
                        Cabut Izin
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  )
}

const spacingGapSection = "space-y-8"
const spacingPaddingLg = "p-6"
