"use client"

import React, { useState, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/Navbar"
import PWARegister from "@/components/PWARegister"
import { Shield, Lock, Eye, EyeOff, User, Mail, UserCheck, Key, Fingerprint, RefreshCw, Smartphone } from "lucide-react"

// MOCK PIN is '1234'
const MOCK_PIN = "1234"

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, isUnlocked, login, unlockScreen, currentUser } = useApp()
  const pathname = usePathname()
  const router = useRouter()

  // Local state for auth screens
  const [authView, setAuthView] = useState<"login" | "register" | "forgot">("login")

  // Form states
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<"user" | "admin">("user")
  const [authError, setAuthError] = useState("")

  // Forgot password states
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotSent, setForgotSent] = useState(false)

  // PIN states for unlock
  const [pin, setPin] = useState("")
  const [pinError, setPinError] = useState(false)
  const [bioScanning, setBioScanning] = useState(false)
  const [bioSuccess, setBioSuccess] = useState(false)

  // Align internal view with URL if the user navigates directly
  useEffect(() => {
    if (pathname === "/login") setAuthView("login")
    else if (pathname === "/register") setAuthView("register")
    else if (pathname === "/forgot-password") setAuthView("forgot")
  }, [pathname])

  // Reset errors when changing views
  useEffect(() => {
    setAuthError("")
    setPinError(false)
    setPin("")
  }, [authView, isLoggedIn])

  // Handle mock login submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setAuthError("Email dan password harus diisi!")
      return
    }
    // Simple demo validation
    if (email.includes("admin")) {
      login("admin")
      router.push("/admin")
    } else {
      login("user")
      router.push("/workspace")
    }
  }

  // Quick action mock login
  const handleQuickLogin = (selectedRole: "user" | "admin") => {
    login(selectedRole)
    if (selectedRole === "admin") {
      router.push("/admin")
    } else {
      router.push("/workspace")
    }
  }

  // Handle mock registration
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !username || !password) {
      setAuthError("Semua field wajib diisi!")
      return
    }
    login(role)
    if (role === "admin") {
      router.push("/admin")
    } else {
      router.push("/workspace")
    }
  }

  // Handle mock forgot password
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!forgotEmail) {
      setAuthError("Email harus diisi!")
      return
    }
    setForgotSent(true)
    setAuthError("")
  }

  // PIN Pad button click
  const handlePinClick = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num
      setPin(newPin)
      setPinError(false)
      
      // Auto-submit if PIN length reaches 4
      if (newPin === MOCK_PIN) {
        setTimeout(() => {
          unlockScreen()
          setPin("")
        }, 300)
      } else if (newPin.length === 4) {
        // Wrong PIN
        setTimeout(() => {
          setPinError(true)
          setPin("")
        }, 300)
      }
    }
  }

  // PIN Clear / Backspace
  const handlePinBackspace = () => {
    setPin(pin.slice(0, -1))
  }

  // Biometric Unlock Simulation
  const handleBiometricUnlock = (type: "Face ID" | "Touch ID") => {
    setBioScanning(true)
    setPinError(false)
    setTimeout(() => {
      setBioScanning(false)
      setBioSuccess(true)
      setTimeout(() => {
        unlockScreen()
        setBioSuccess(false)
      }, 1000)
    }, 1500)
  }

  // Check if current route is a public auth route
  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password"
  const isUnlockRoute = pathname === "/unlock"

  // RENDER: Not Logged In
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-900 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
        {/* Dynamic Glowing Backgrounds */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md bg-white/5 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/10 dark:border-zinc-800/80 rounded-3xl p-8 shadow-2xl relative z-10">
          
          {/* Logo header */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg mb-3">
              N
            </div>
            <h2 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              NEXAI v2.1
            </h2>
            <p className="text-xs text-zinc-500 font-medium mt-1">
              Personal Intelligent Operating System
            </p>
          </div>

          <AnimatePresence mode="wait">
            {authView === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-white mb-2">Selamat Datang Kembali</h3>
                  
                  {authError && (
                    <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="email"
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Password</label>
                      <button
                        type="button"
                        onClick={() => setAuthView("forgot")}
                        className="text-[11px] font-bold text-violet-400 hover:text-violet-300"
                      >
                        Lupa?
                      </button>
                    </div>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-11 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3.5 text-zinc-500 hover:text-zinc-350"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl py-3.5 text-xs font-bold shadow-lg shadow-violet-600/20 transition-all duration-200"
                  >
                    Masuk ke Workspace
                  </button>
                </form>

                {/* Quick logins */}
                <div className="mt-6 pt-6 border-t border-zinc-800/80">
                  <p className="text-[10px] text-center font-bold text-zinc-500 uppercase tracking-widest mb-3">Akses Cepat Penguji (Mock Auth)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleQuickLogin("user")}
                      className="flex items-center justify-center gap-2 bg-zinc-850 hover:bg-zinc-800 border border-zinc-850 hover:border-zinc-700 text-zinc-200 rounded-xl py-3 text-xs font-bold transition-all"
                    >
                      <User className="w-3.5 h-3.5 text-violet-400" />
                      <span>Mode User</span>
                    </button>
                    <button
                      onClick={() => handleQuickLogin("admin")}
                      className="flex items-center justify-center gap-2 bg-zinc-850 hover:bg-zinc-800 border border-zinc-850 hover:border-zinc-700 text-zinc-200 rounded-xl py-3 text-xs font-bold transition-all"
                    >
                      <Shield className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Mode Admin</span>
                    </button>
                  </div>
                </div>

                <div className="text-center mt-6">
                  <p className="text-xs text-zinc-400">
                    Belum punya akun?{" "}
                    <button
                      onClick={() => setAuthView("register")}
                      className="font-bold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      Daftar Baru
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {authView === "register" && (
              <motion.div
                key="register"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-white mb-2">Buat Akun Baru</h3>

                  {authError && (
                    <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl">
                      {authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Nama Lengkap</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="Nama Lengkap Anda"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="email"
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Username</label>
                    <div className="relative">
                      <UserCheck className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="username_kamu"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Password</label>
                    <div className="relative">
                      <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Role switch */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Pilih Role Awal</label>
                    <div className="grid grid-cols-2 gap-2 bg-zinc-950/60 p-1 rounded-xl border border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setRole("user")}
                        className={`py-2 text-[10px] font-bold rounded-lg transition-all ${
                          role === "user" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-205"
                        }`}
                      >
                        User Workspace
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("admin")}
                        className={`py-2 text-[10px] font-bold rounded-lg transition-all ${
                          role === "admin" ? "bg-emerald-600 text-white" : "text-zinc-400 hover:text-zinc-205"
                        }`}
                      >
                        System Admin
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl py-3.5 text-xs font-bold transition-all duration-200"
                  >
                    Daftar Akun Baru
                  </button>
                </form>

                <div className="text-center mt-6">
                  <p className="text-xs text-zinc-400">
                    Sudah punya akun?{" "}
                    <button
                      onClick={() => setAuthView("login")}
                      className="font-bold text-violet-400 hover:text-violet-300 transition-colors"
                    >
                      Masuk
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {authView === "forgot" && (
              <motion.div
                key="forgot"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                {!forgotSent ? (
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <h3 className="text-lg font-bold text-white mb-1">Lupa Password</h3>
                    <p className="text-xs text-zinc-400 mb-3">Masukkan email terdaftar. Kami akan mengirimkan mock link untuk merestore akun Anda.</p>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-medium text-white placeholder-zinc-600 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl py-3.5 text-xs font-bold transition-all"
                    >
                      Kirim Kode Reset
                    </button>
                  </form>
                ) : (
                  <div className="text-center space-y-4 py-4">
                    <div className="w-12 h-12 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mx-auto mb-2">
                      <Mail className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white">Email Terkirim</h3>
                    <p className="text-xs text-zinc-400 max-w-xs mx-auto">Kami telah mengirimkan instruksi pemulihan ke <span className="text-white font-semibold">{forgotEmail}</span>. (Dalam mode demo, Anda dapat langsung kembali masuk).</p>
                    <button
                      onClick={() => {
                        setForgotSent(false)
                        setAuthView("login")
                      }}
                      className="w-full bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl py-3.5 text-xs font-bold transition-all"
                    >
                      Kembali ke Halaman Login
                    </button>
                  </div>
                )}

                {!forgotSent && (
                  <div className="text-center mt-6">
                    <button
                      onClick={() => setAuthView("login")}
                      className="text-xs font-bold text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      Batal & Kembali ke Login
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    )
  }

  // RENDER: Logged In but Locked Screen
  if (isLoggedIn && !isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] rounded-full bg-violet-900/10 blur-[130px] pointer-events-none" />

        <div className="w-full max-w-sm flex flex-col items-center">
          {/* Top Lock Indicator */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-8 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-violet-400 mx-auto shadow-2xl relative mb-4">
              <Lock className="w-7 h-7" />
              {bioScanning && (
                <div className="absolute inset-0 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{currentUser.name}</h2>
            <p className="text-xs text-zinc-500 mt-1">Sistem Terkunci • Masukkan PIN {MOCK_PIN}</p>
          </motion.div>

          {/* Bio scanning panel */}
          <AnimatePresence>
            {bioScanning && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-violet-950/20 border border-violet-500/25 rounded-2xl p-4 w-full text-center text-xs font-semibold text-violet-300 flex items-center justify-center gap-3 mb-6"
              >
                <Fingerprint className="w-5 h-5 animate-pulse text-violet-400" />
                <span>Memindai Biometrik Sidik Jari / Wajah...</span>
              </motion.div>
            )}

            {bioSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-950/20 border border-emerald-500/25 rounded-2xl p-4 w-full text-center text-xs font-semibold text-emerald-300 flex items-center justify-center gap-3 mb-6"
              >
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <span>Biometrik Terverifikasi! Membuka Kunci...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dots Indicator */}
          <div className="flex gap-4 justify-center mb-8">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                  pinError
                    ? "bg-red-500 animate-bounce"
                    : idx < pin.length
                    ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50"
                    : "bg-zinc-800"
                }`}
              />
            ))}
          </div>

          {/* PIN Pad */}
          <div className="grid grid-cols-3 gap-4 w-full max-w-[280px]">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                onClick={() => handlePinClick(num)}
                disabled={bioScanning || bioSuccess}
                className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 hover:border-white/10 flex items-center justify-center text-lg font-bold transition-all text-white outline-none"
              >
                {num}
              </button>
            ))}

            {/* Face ID / Fingerprint simulation shortcut */}
            <button
              onClick={() => handleBiometricUnlock("Face ID")}
              disabled={bioScanning || bioSuccess}
              title="Simulasi Face ID"
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-violet-400 outline-none"
            >
              <Fingerprint className="w-6 h-6" />
            </button>

            <button
              onClick={() => handlePinClick("0")}
              disabled={bioScanning || bioSuccess}
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-lg font-bold transition-all text-white outline-none"
            >
              0
            </button>

            {/* Backspace */}
            <button
              onClick={handlePinBackspace}
              disabled={bioScanning || bioSuccess}
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all text-zinc-400 outline-none"
            >
              Clear
            </button>
          </div>
          
          <button
            onClick={() => handleBiometricUnlock("Face ID")}
            className="mt-8 text-xs font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Simulasi Biometrik WebAuthn
          </button>
        </div>
      </div>
    )
  }

  // RENDER: Logged In and Unlocked (Show normal system workspace with Navbar layout)
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen md:pl-64 pb-28 md:pb-8 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
          {children}
        </div>
      </main>

      <PWARegister />
    </div>
  )
}
