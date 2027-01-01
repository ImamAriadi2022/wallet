"use client"

import React, { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { User, Mail, HardDrive, Smartphone, MapPin, Clock, Calendar, CheckCircle2, Target, PiggyBank, Star, MessageSquareQuote } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import { gradients } from "@/design-system/shared/tokens"
import { Badge, StatCard, PageHeader, EmptyState, ProgressBar } from "@/components/user"

type ProfileSnapshot = {
  user?: {
    createdAt?: string
    subscription?: {
      startedAt?: string
      expiresAt?: string | null
      isLifetime?: boolean
      status?: string
      plan?: {
        name?: string
        slug?: string
        dailyAIQuota?: number
      }
    } | null
    aiQuota?: {
      dailyLimit?: number
      usedToday?: number
    } | null
  }
  profile?: {
    fullName?: string | null
    bio?: string | null
    avatar?: string | null
  } | null
}

function formatJoinedDate(value?: string) {
  if (!value) return "Baru bergabung"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Baru bergabung"
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(date)
}

function planToStorageLimit(plan?: string) {
  return 100
}

function planToLabel(snapshot?: ProfileSnapshot | null, fallbackPlan?: string) {
  const slug = snapshot?.user?.subscription?.plan?.slug?.toLowerCase()
  if (slug === "lifetime") return "AI Premium"
  if (slug === "enterprise") return "Team"
  if (slug === "pro") return "Pro"
  return fallbackPlan || "Free"
}

export default function ProfileView() {
  const { currentUser, trustedDevices, tasks, goals, accounts, getUserTestimonialStatus } = useApp()
  const [profileSnapshot, setProfileSnapshot] = useState<ProfileSnapshot | null>(null)

  const testimonialStatus = getUserTestimonialStatus(currentUser.username)

  useEffect(() => {
    let alive = true
    const loadProfile = async () => {
      const res = await apiClient.get<ProfileSnapshot>("/api/me")
      if (alive && res.success && res.data?.user) {
        setProfileSnapshot(res.data)
      }
    }

    void loadProfile()
    return () => {
      alive = false
    }
  }, [])

  const displayName = profileSnapshot?.profile?.fullName || currentUser.name
  const displayBio = profileSnapshot?.profile?.bio || currentUser.bio
  const displayAvatar = profileSnapshot?.profile?.avatar || currentUser.avatar
  const displayEmail = currentUser.email
  const displayPlan = planToLabel(profileSnapshot, currentUser.plan)
  const joinedAt = profileSnapshot?.user?.createdAt || currentUser.joinedAt
  const totalStorage = planToStorageLimit(displayPlan)
  const usedStorage = Math.min(
    totalStorage,
    Math.max(4, (tasks.length * 1.8) + (goals.length * 1.6) + (accounts.length * 1.2))
  )

  const completedTasksCount = tasks.filter((t) => t.status === "DONE").length
  const completedGoalsCount = goals.filter((g) => g.currentValue >= g.targetValue).length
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

          <div className={cn("w-24 h-24 relative mt-6 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg border-4 overflow-hidden", gradients.primary, radius.avatar, colors.border.DEFAULT)}>
            {displayAvatar && (displayAvatar.startsWith("/") || displayAvatar.startsWith("http")) ? (
              <img src={displayAvatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              displayAvatar
            )}
          </div>

          <h2 className={cn(typography.title.large, colors.text.primary, "mt-4 font-black")}>{displayName}</h2>

          <span className={cn("text-xs font-bold px-3 py-1 mt-1.5 border hidden", colors.accent.purple.soft, radius.badge)}>
            Plan: {displayPlan}
          </span>

          {badge && (
            <Badge variant={badge.variant} size="md" className="mt-1.5 gap-1.5">
              {badge.icon}
              {badge.label}
            </Badge>
          )}

          <p className={cn(typography.body.small, colors.text.secondary, "mt-4 leading-relaxed font-medium max-w-xs")}>
            &ldquo;{displayBio}&rdquo;
          </p>

          <div className={cn("w-full my-5 border-t", colors.border.light)} />

          <div className={cn("w-full space-y-3.5 text-left", typography.label.large, colors.text.secondary)}>
            <div className="flex items-center gap-2.5">
              <User className={cn("w-4 h-4", colors.text.muted)} />
              <span>@{currentUser.username}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className={cn("w-4 h-4", colors.text.muted)} />
              <span className="truncate">{displayEmail}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className={cn("w-4 h-4", colors.text.muted)} />
              <span>Bergabung {formatJoinedDate(joinedAt)}</span>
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
              label={`${usedStorage.toFixed(0)} MB terpakai`}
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
                      <button className="text-[11px] font-medium px-2.5 py-1 border border-[var(--danger)]/30 text-[var(--danger)] bg-[var(--danger)]/5 hover:bg-[var(--danger)]/15 transition-colors rounded-[8px] cursor-pointer">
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
