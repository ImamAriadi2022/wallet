"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Settings, User, Shield, Moon, Bell, Info, ChevronRight,
  Lock, Fingerprint, Smartphone, Palette
} from "lucide-react"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } }
}

export default function PengaturanPage() {
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const [notifications, setNotifications] = useState({
    transaksi: true,
    tagihan: true,
    promo: false,
    laporan: true
  })

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
          <Settings className="w-8 h-8 text-violet-500" />
          Pengaturan
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm max-w-xl">
          Kelola akun dan preferensi
        </p>
      </div>

      {/* PROFILE SECTION */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">Profil</h3>
          </div>
          <div className="flex items-center gap-4 bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl p-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xl font-black flex-shrink-0">
              IA
            </div>
            <div>
              <p className="font-bold text-zinc-800 dark:text-zinc-200 text-lg">Imam Ariadi</p>
              <p className="text-sm text-zinc-400 dark:text-zinc-500">imam@example.com</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* SECURITY SECTION */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">Keamanan</h3>
          </div>
          <div className="space-y-1">
            <button className="w-full flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/30 rounded-2xl px-4 py-3.5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-zinc-400" />
                <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Ubah Password</span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>
            <button className="w-full flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/30 rounded-2xl px-4 py-3.5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-zinc-400" />
                <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Ubah PIN</span>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </button>
            <div className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3.5">
              <div className="flex items-center gap-3">
                <Fingerprint className="w-5 h-5 text-zinc-400" />
                <div>
                  <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Biometric</span>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Fingerprint / Face ID</p>
                </div>
              </div>
              <button
                onClick={() => setBiometricEnabled(!biometricEnabled)}
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                  biometricEnabled ? "bg-violet-600" : "bg-zinc-300 dark:bg-zinc-700"
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                    biometricEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* THEME SECTION */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">Tampilan</h3>
          </div>
          <div className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-zinc-400" />
              <div>
                <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Mode Gelap</span>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Ikuti tema sistem</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500">Otomatis</span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* NOTIFICATION SECTION */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">Notifikasi</h3>
          </div>
          <div className="space-y-1">
            {[
              { key: "transaksi" as const, label: "Transaksi Baru", desc: "Saat ada pemasukan atau pengeluaran" },
              { key: "tagihan" as const, label: "Tagihan", desc: "Pengingat tagihan bulanan" },
              { key: "promo" as const, label: "Promo & Update", desc: "Informasi fitur dan promo terbaru" },
              { key: "laporan" as const, label: "Laporan Bulanan", desc: "Ringkasan keuangan setiap bulan" }
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3.5">
                <div>
                  <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">{item.label}</span>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">{item.desc}</p>
                </div>
                <button
                  onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                    notifications[item.key] ? "bg-violet-600" : "bg-zinc-300 dark:bg-zinc-700"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
                      notifications[item.key] ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* APP INFO */}
      <motion.div variants={itemVariants} className="glass-card rounded-3xl overflow-hidden shadow-md">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-violet-500" />
            <h3 className="font-bold text-zinc-800 dark:text-zinc-200">Info Aplikasi</h3>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3.5">
              <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Nama Aplikasi</span>
              <span className="text-sm text-zinc-400 dark:text-zinc-500">Wallet AI</span>
            </div>
            <div className="flex items-center justify-between bg-zinc-100/50 dark:bg-zinc-900/30 rounded-2xl px-4 py-3.5">
              <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Versi</span>
              <span className="text-sm text-zinc-400 dark:text-zinc-500">1.0.0</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
