"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import {
  User, Shield, Clock, Smartphone, MapPin, Key,
  LogOut, Save, Check
} from "lucide-react"

export default function AdminProfile() {
  const { currentUser, loginHistory, logout } = useApp()

  // Logout confirmation
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [displayName, setDisplayName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)

  // Change email
  const [showChangeEmail, setShowChangeEmail] = useState(false)
  const [currentEmail, setCurrentEmail] = useState(currentUser.email)
  const [newEmail, setNewEmail] = useState("")
  const [confirmEmail, setConfirmEmail] = useState("")
  const [emailVerified, setEmailVerified] = useState(false)

  // Change password
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordChanged, setPasswordChanged] = useState(false)

  const getPasswordStrength = (pw: string) => {
    if (pw.length < 6) return { label: "Lemah", color: "text-red-400", bg: "bg-red-500/10", width: "25%" }
    if (pw.length < 10) return { label: "Sedang", color: "text-amber-400", bg: "bg-amber-500/10", width: "55%" }
    if (pw.length < 14) return { label: "Kuat", color: "text-emerald-400", bg: "bg-emerald-500/10", width: "80%" }
    return { label: "Sangat Kuat", color: "text-emerald-300", bg: "bg-emerald-400/10", width: "100%" }
  }

  const handleSaveDisplayName = () => {
    alert("Nama display berhasil diperbarui! (Mock)")
  }

  const handleVerifyEmail = () => {
    if (!newEmail || !confirmEmail) return
    if (newEmail !== confirmEmail) {
      alert("Email baru dan konfirmasi email tidak cocok.")
      return
    }
    setEmailVerified(true)
    alert("Email berhasil diverifikasi! (Mock verification — belum ada email provider)")
  }

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) return
    if (newPassword.length < 6) {
      alert("Password minimal 6 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      alert("Password baru dan konfirmasi tidak cocok.")
      return
    }
    setPasswordChanged(true)
    alert("Password berhasil diubah! (Mock)")
  }

  const handleLogout = () => {
    setShowLogoutModal(false)
    logout()
  }

  const lastLogin = loginHistory.length > 0
    ? loginHistory[loginHistory.length - 1]
    : { timestamp: new Date().toISOString(), device: "Chrome pada Windows", location: "Jakarta, Indonesia" }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider">Admin Profile</h2>
        <p className="text-xs text-zinc-400 mt-1">Informasi akun administrator dan pengaturan keamanan.</p>
      </div>

      {/* Profile Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-extrabold text-lg text-white shadow-md shrink-0">
            {currentUser.avatar}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-black text-white">{currentUser.name}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">@{currentUser.username}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                {currentUser.plan}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-black uppercase tracking-wider">
                Administrator
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all outline-none ${
              showSettings
                ? "bg-zinc-800 text-zinc-300"
                : "bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20"
            }`}
          >
            {showSettings ? "Tutup Pengaturan" : "Account Settings"}
          </button>
        </div>
      </div>

      {/* Account Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-violet-400" />
                Account Settings
              </h3>

              {/* Change Name */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Display Name</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                  />
                  <button
                    onClick={handleSaveDisplayName}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Simpan
                  </button>
                </div>
              </div>

              {/* Change Username */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Username</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                  />
                  <button
                    onClick={() => alert("Username berhasil diperbarui! (Mock)")}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-xl text-[10px] font-bold transition-all flex items-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Simpan
                  </button>
                </div>
              </div>

              {/* Change Email */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Email</label>
                  {!showChangeEmail && (
                    <button
                      onClick={() => setShowChangeEmail(true)}
                      className="text-[9px] font-black text-emerald-400 hover:text-emerald-300"
                    >
                      Change Email
                    </button>
                  )}
                </div>
                <p className="text-xs font-bold text-white">{currentUser.email}</p>

                {showChangeEmail && (
                  <div className="space-y-3 pt-2 border-t border-zinc-800">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Current Email</label>
                      <input
                        type="email"
                        value={currentEmail}
                        onChange={(e) => setCurrentEmail(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">New Email</label>
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Confirm Email</label>
                      <input
                        type="email"
                        value={confirmEmail}
                        onChange={(e) => setConfirmEmail(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleVerifyEmail}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                      >
                        {emailVerified ? "Email Terverifikasi ✓" : "Verifikasi Email"}
                      </button>
                      <button
                        onClick={() => setShowChangeEmail(false)}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Change Password */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Password</label>
                  {!showChangePassword && (
                    <button
                      onClick={() => setShowChangePassword(true)}
                      className="text-[9px] font-black text-emerald-400 hover:text-emerald-300"
                    >
                      Change Password
                    </button>
                  )}
                </div>
                <p className="text-xs text-zinc-500 font-semibold">Terakhir diubah: 15 Januari 2025</p>

                {showChangePassword && (
                  <div className="space-y-3 pt-2 border-t border-zinc-800">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Current Password</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                      {newPassword && (
                        <div className="mt-2 space-y-1">
                          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${getPasswordStrength(newPassword).bg.replace('bg-', 'bg-')}`}
                              style={{ width: getPasswordStrength(newPassword).width, backgroundColor: getPasswordStrength(newPassword).color === 'text-red-400' ? '#f87171' : getPasswordStrength(newPassword).color === 'text-amber-400' ? '#fbbf24' : '#34d399' }}
                            />
                          </div>
                          <span className={`text-[9px] font-bold ${getPasswordStrength(newPassword).color}`}>
                            Kekuatan: {getPasswordStrength(newPassword).label}
                            {newPassword.length < 6 && " (Minimal 6 karakter)"}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-semibold block mb-1">Confirm Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs font-bold text-white outline-none"
                      />
                      {confirmPassword && newPassword !== confirmPassword && (
                        <p className="text-[9px] text-red-400 font-bold mt-1">Password tidak cocok</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleChangePassword}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                      >
                        {passwordChanged ? "Password Diubah ✓" : "Ubah Password"}
                      </button>
                      <button
                        onClick={() => setShowChangePassword(false)}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-bold transition-all"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security Overview */}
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

      {/* Logout Button */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
        <button
          onClick={() => setShowLogoutModal(true)}
          className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-2xl py-4 text-xs font-bold transition-all flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout dari Akun Admin
        </button>
      </div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto">
                  <LogOut className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-black text-white">Konfirmasi Logout</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Apakah Anda yakin ingin keluar? Anda akan diarahkan ke halaman login.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl py-3 text-xs font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white rounded-xl py-3 text-xs font-bold transition-all"
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
