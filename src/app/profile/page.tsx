"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { User, Mail, Shield, ShieldCheck, HardDrive, Smartphone, MapPin, Clock, Calendar, CheckCircle2, Target, PiggyBank, Edit3, Star, MessageSquareQuote } from "lucide-react"

export default function ProfilePage() {
  const { currentUser, trustedDevices, tasks, goals, accounts, getUserTestimonialStatus } = useApp()

  const testimonialStatus = getUserTestimonialStatus(currentUser.username)

  // Calculate statistics from mock global state
  const completedTasksCount = tasks.filter((t) => t.status === "Done").length
  const completedGoalsCount = goals.filter((g) => g.currentAmount >= g.targetAmount).length
  const totalSavings = accounts
    .filter((a) => a.type === "DIGITAL_SAVINGS" || a.id === "seabank" || a.id === "jago" || a.id === "blu")
    .reduce((sum, a) => sum + a.balance, 0)

  // Format currency
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num)
  }

  // Storage metrics (mock)
  const usedStorage = 3.7 // GB
  const totalStorage = currentUser.plan === "Pro" ? 20 : currentUser.plan === "AI Premium" ? 100 : 5 // GB
  const storagePercentage = (usedStorage / totalStorage) * 100

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white">Profil Pengguna</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Kelola data personal, lisensi, dan perangkat terhubung.
          </p>
        </div>
      </div>

      {/* Profile Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Avatar & Bio */}
        <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col items-center text-center relative overflow-hidden shadow-sm">
          <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-10 dark:opacity-20" />
          
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg relative mt-6 border-4 border-white dark:border-zinc-900">
            {currentUser.avatar}
          </div>

          <h2 className="text-lg font-black text-zinc-900 dark:text-white mt-4">{currentUser.name}</h2>
          <span className="text-xs bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 font-bold px-3 py-1 rounded-full mt-1.5 border border-violet-100 dark:border-violet-900/50">
            Plan: {currentUser.plan}
          </span>

          {testimonialStatus !== "NEVER_SUBMITTED" && (
            <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mt-1.5 border ${
              testimonialStatus === "PUBLISHED"
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50"
                : testimonialStatus === "REJECTED"
                ? "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/50"
                : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/50"
            }`}>
              {testimonialStatus === "PUBLISHED" ? <Star className="w-3.5 h-3.5 fill-current" /> : <MessageSquareQuote className="w-3.5 h-3.5" />}
              {testimonialStatus === "PUBLISHED" ? "⭐ Kontributor NEXAI" : testimonialStatus === "REJECTED" ? "Testimoni Ditolak" : "📝 Testimoni Terkirim"}
            </span>
          )}

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-4 leading-relaxed font-medium">
            &quot;{currentUser.bio}&quot;
          </p>

          <div className="w-full border-t border-zinc-100 dark:border-zinc-850 my-5" />

          <div className="w-full space-y-3.5 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-zinc-400" />
              <span>@{currentUser.username}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-zinc-400" />
              <span className="truncate">{currentUser.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-zinc-400" />
              <span>Bergabung Juni 2026</span>
            </div>
          </div>
        </div>

        {/* Right: Storage & Stats */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Activity summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Tugas Selesai</p>
                <h3 className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">{completedTasksCount}</h3>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Goal Tercapai</p>
                <h3 className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">{completedGoalsCount}</h3>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Tabungan Aktif</p>
                <h3 className="text-xs font-black text-zinc-900 dark:text-white mt-0.5 truncate max-w-[120px]" title={formatIDR(totalSavings)}>
                  {formatIDR(totalSavings)}
                </h3>
              </div>
            </div>
          </div>

          {/* Storage Usage Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-300 flex items-center justify-center">
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Penyimpanan Akun (Cloud Storage)</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Digunakan untuk menyimpan tasks, file proyek, dan riwayat keuangan.</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-zinc-650 dark:text-zinc-350">
                <span>{usedStorage} GB terpakai</span>
                <span>Kapasitas {totalStorage} GB</span>
              </div>
              <div className="w-full h-3 bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-all duration-500 rounded-full"
                  style={{ width: `${storagePercentage}%` }}
                />
              </div>
              <p className="text-[10px] text-zinc-400 mt-1">
                Persentase pemakaian: <span className="font-semibold text-violet-500">{storagePercentage.toFixed(1)}%</span>
              </p>
            </div>
          </div>

          {/* Connected/Trusted Devices Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-355 flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Perangkat Terpercaya ({trustedDevices.length})</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Sesi aktif Anda pada perangkat yang disetujui.</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {trustedDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-900 dark:text-white">{dev.deviceName}</span>
                        {dev.isCurrent && (
                          <span className="text-[8px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded">
                            Sesi Ini
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-zinc-450 dark:text-zinc-400 mt-0.5 font-medium">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-zinc-450" />
                          {dev.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-zinc-450" />
                          {dev.lastActive}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!dev.isCurrent && (
                    <button className="text-[10px] font-bold text-red-500 hover:text-red-400 px-2 py-1 rounded bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-colors">
                      Cabut Izin
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
