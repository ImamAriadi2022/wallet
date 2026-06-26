"use client"

import { Shield, Clock, Smartphone, MapPin, Key, Check } from "lucide-react"

interface LoginEntry {
  timestamp: string
  device: string
  location: string
}

interface ProfileSecurityOverviewProps {
  lastLogin: LoginEntry
}

export default function ProfileSecurityOverview({ lastLogin }: ProfileSecurityOverviewProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
      <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
        <Shield className="w-4 h-4 text-emerald-400" />
        Security Overview
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Clock className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Last Login</span>
          </div>
          <p className="text-xs font-bold text-white">
            {new Date(lastLogin.timestamp).toLocaleDateString("id-ID", {
              year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
            })}
          </p>
          <p className="text-[10px] text-zinc-500 font-semibold">
            {lastLogin.location} — {lastLogin.device}
          </p>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Smartphone className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Login Devices</span>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold text-white">Chrome pada Windows</p>
            <p className="text-[10px] text-zinc-500 font-semibold">192.168.1.1 — Jakarta, Indonesia</p>
            <span className="inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase bg-emerald-500/10 text-emerald-400">
              Perangkat Saat Ini
            </span>
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <MapPin className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Recent Activity</span>
          </div>
          <div className="space-y-1.5">
            {["Login dari Chrome • Jakarta", "Ubah pengaturan produk", "Akses audit log", "Lihat dashboard admin"].map((act, i) => (
              <div key={i} className="flex items-center gap-2 text-[10px]">
                <div className="w-1 h-1 rounded-full bg-emerald-500" />
                <span className="text-zinc-300 font-semibold">{act}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-zinc-400">
            <Key className="w-4 h-4" />
            <span className="text-[9px] font-black uppercase tracking-wider">Password</span>
          </div>
          <p className="text-xs font-bold text-white">Terakhir diubah:</p>
          <p className="text-[10px] text-zinc-500 font-semibold">15 Januari 2025</p>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
            <Check className="w-3 h-3" />
            <span>Kata sandi aman</span>
          </div>
        </div>
      </div>
    </div>
  )
}
