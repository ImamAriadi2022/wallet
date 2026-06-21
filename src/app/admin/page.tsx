"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { Shield, ShieldAlert, Users, Server, Cpu, Database, Activity, Lock, EyeOff, Search } from "lucide-react"

export default function AdminPage() {
  const { currentUser } = useApp()
  const [searchQuery, setSearchQuery] = useState("")

  // Mock User Directory
  const mockUsers = [
    { id: "u-1", name: "Imam Ariadi", email: "imam@example.com", plan: "Pro", joined: "2026-06-01", status: "Active" },
    { id: "u-2", name: "Rian", email: "rian@example.com", plan: "Team", joined: "2026-06-05", status: "Active" },
    { id: "u-3", name: "Chelsea", email: "chelsea@example.com", plan: "Pro", joined: "2026-06-10", status: "Active" },
    { id: "u-4", name: "Ahmad", email: "ahmad@example.com", plan: "Free", joined: "2026-06-12", status: "Active" },
    { id: "u-5", name: "Siti", email: "siti@example.com", plan: "AI Premium", joined: "2026-06-15", status: "Active" },
    { id: "u-6", name: "Budi", email: "budi@example.com", plan: "Free", joined: "2026-06-18", status: "Suspended" },
  ]

  const filteredUsers = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <Shield className="w-7 h-7 text-emerald-500" />
            Admin System Control
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
            Monitor infrastruktur cloud, beban komputasi AI, serta direktori user dalam platform NEXAI OS.
          </p>
        </div>
      </div>

      {/* PRIVACY FIRST BANNER */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
            Protokol Privasi Pengguna Aktif (Privacy-First Policy)
          </h4>
          <p className="text-[11px] text-zinc-650 dark:text-zinc-450 mt-1 leading-relaxed font-semibold">
            Sebagai Administrator, Anda <span className="text-red-500 font-bold">TIDAK MEMILIKI AKSES</span> untuk membaca data tugas pribadi, tabungan, wishlist, maupun catatan transaksi keuangan pengguna. Seluruh data dienkripsi end-to-end secara lokal di client browser mereka.
          </p>
        </div>
      </div>

      {/* Admin Performance Counters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <Users className="w-5 h-5 text-zinc-400" />
            <span className="text-[8px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">Sehat</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Total User Aktif</span>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">2,842</h3>
            <p className="text-[9px] text-zinc-450 mt-1">+14% dari minggu lalu</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <Cpu className="w-5 h-5 text-zinc-400" />
            <span className="text-[8px] font-black uppercase text-violet-500 bg-violet-500/10 px-1.5 py-0.5 rounded">Rata-rata</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Beban CPU Cluster AI</span>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">32.8%</h3>
            <p className="text-[9px] text-zinc-450 mt-1">12 unit nodes beroperasi</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <Database className="w-5 h-5 text-zinc-400" />
            <span className="text-[8px] font-black uppercase text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">Kapasitas</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Storage Terdistribusi</span>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">482.4 GB</h3>
            <p className="text-[9px] text-zinc-450 mt-1">Dari kapasitas cluster 1.2 TB</p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <Activity className="w-5 h-5 text-zinc-400" />
            <span className="text-[8px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">99.98%</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Latensi API Gateway</span>
            <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1">14 ms</h3>
            <p className="text-[9px] text-zinc-450 mt-1">Metrik respons rata-rata global</p>
          </div>
        </div>

      </div>

      {/* SVG Health Charts & Infrastructure Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: CPU Load Simulated Chart (Col span 2) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Grafik Beban Cluster AI (24 Jam Terakhir)</h3>
          
          <div className="h-44 flex items-end gap-2.5 pt-4 border-b border-l border-zinc-100 dark:border-zinc-850 px-2 relative">
            
            {/* Simulated bars */}
            {[24, 38, 45, 30, 25, 42, 60, 85, 90, 72, 55, 40, 32, 28, 35, 48, 50, 42].map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full group">
                <div
                  className="w-full bg-gradient-to-t from-violet-600 to-indigo-500 group-hover:from-violet-500 group-hover:to-indigo-400 transition-all rounded-t-sm"
                  style={{ height: `${val}%` }}
                />
                <span className="opacity-0 group-hover:opacity-100 absolute top-0 bg-zinc-800 text-white text-[8px] px-1 py-0.5 rounded transition-all">
                  {val}%
                </span>
              </div>
            ))}

            <div className="absolute left-2 top-2 text-[9px] font-bold text-zinc-400">Node Cluster: NEXAI-GPU-01</div>
          </div>
        </div>

        {/* Right: Storage Node logs */}
        <div className="lg:col-span-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Infrastruktur Status</h3>
            <div className="space-y-3 text-[10px] font-semibold text-zinc-600 dark:text-zinc-400">
              <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                <span>NEXAI-Auth-DB</span>
                <span className="text-emerald-500">OPERASIONAL</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                <span>Stripe-Payment-Service</span>
                <span className="text-emerald-500">OPERASIONAL</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                <span>NEXAI-Inference-Node-1</span>
                <span className="text-emerald-500">OPERASIONAL</span>
              </div>
              <div className="flex justify-between items-center p-2.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-xl">
                <span>IPFS-Storage-Sync</span>
                <span className="text-emerald-500">OPERASIONAL</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-850 text-center">
            <span className="text-[9px] text-zinc-400">Status Server diperbarui secara live</span>
          </div>
        </div>

      </div>

      {/* User Directory Management with Encrypted values */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Direktori Pengguna Terdaftar ({mockUsers.length})</h3>
          
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Cari user berdasarkan nama/email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold outline-none transition-colors dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-450 font-black uppercase text-[10px] tracking-wider pb-3">
                <th className="pb-3">Nama Lengkap</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Subscription</th>
                <th className="pb-3">Catatan Finansial</th>
                <th className="pb-3">Tasks / Projects</th>
                <th className="pb-3">Tanggal Gabung</th>
                <th className="pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 font-semibold text-zinc-650 dark:text-zinc-350">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors">
                  <td className="py-3.5 text-zinc-900 dark:text-white font-bold">{u.name}</td>
                  <td className="py-3.5 text-zinc-550 dark:text-zinc-400">{u.email}</td>
                  <td className="py-3.5">
                    <span className="bg-violet-500/10 border border-violet-500/20 text-violet-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide">
                      {u.plan}
                    </span>
                  </td>
                  {/* Financial Privacy Locked */}
                  <td className="py-3.5 text-zinc-400">
                    <div className="flex items-center gap-1.5" title="Data Finansial Dienkripsi Lokal & Terkunci">
                      <Lock className="w-3.5 h-3.5 text-amber-500" />
                      <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-[10px] font-bold">Terlindungi</span>
                    </div>
                  </td>
                  {/* Tasks/Projects Privacy Locked */}
                  <td className="py-3.5 text-zinc-400">
                    <div className="flex items-center gap-1.5" title="Data Tugas & Proyek Terkunci">
                      <Lock className="w-3.5 h-3.5 text-amber-500" />
                      <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-[10px] font-bold">Terlindungi</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-zinc-500">{u.joined}</td>
                  <td className="py-3.5 text-right">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide ${
                      u.status === "Active" 
                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" 
                        : "bg-red-500/10 border border-red-500/20 text-red-500"
                    }`}>
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
