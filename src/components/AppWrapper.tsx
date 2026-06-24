"use client"

import React, { useState, useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { storageService } from "@/lib/storageService"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import Navbar from "@/components/Navbar"
import TopNavbar from "@/components/TopNavbar"
import PWARegister from "@/components/PWARegister"
import EngagementPopup from "@/components/EngagementPopup"
import CampaignBanner from "@/components/CampaignBanner"
import Footer from "@/components/Footer"
import { 
  Shield, Lock, Eye, EyeOff, User, Mail, UserCheck, 
  Key, Fingerprint, Sparkles, Plane, Layers, Smartphone, 
  CheckCircle, ArrowRight, ShieldCheck, ShieldAlert
} from "lucide-react"

interface RegisteredUser {
  id?: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  plan: string;
  role?: "user" | "admin";
}

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const { 
    isLoggedIn, isUnlocked, login, unlockScreen, 
    currentUser, customPin, setCustomPin,
    aiQuotaModal, setAIQuotaModal, addAdminUser,
    getNextCampaignForUser, logCampaignView, logReminderAction,
    registerUser, loginUser
  } = useApp()
  const pathname = usePathname()
  const router = useRouter()

  // Onboarding Workflow Step
  // "onboarding" -> "auth" -> "pin_setup" -> "biometric_setup"
  const [step, setStep] = useState<"onboarding" | "auth" | "pin_setup" | "biometric_setup">("onboarding")

  // Onboarding Carousel Slide
  const [onboardingSlide, setOnboardingSlide] = useState(0)

  // Auth Views
  const [authView, setAuthView] = useState<"login" | "register" | "forgot">("login")
  const [authenticatedUser, setAuthenticatedUser] = useState<RegisteredUser | null>(null)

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

  // Custom PIN Setup States
  const [pinSetupStep, setPinSetupStep] = useState<"enter" | "confirm">("enter")
  const [enteredPin, setEnteredPin] = useState("")
  const [confirmPinVal, setConfirmPinVal] = useState("")
  const [pinSetupError, setPinSetupError] = useState("")

  // Lockscreen state
  const [pinUnlockVal, setPinUnlockVal] = useState("")
  const [pinUnlockError, setPinUnlockError] = useState(false)
  const [bioScanning, setBioScanning] = useState(false)
  const [bioSuccess, setBioSuccess] = useState(false)

  // Align internal auth view with URL if direct access
  useEffect(() => {
    if (pathname === "/login") {
      setStep("auth")
      setAuthView("login")
    } else if (pathname === "/register") {
      setStep("auth")
      setAuthView("register")
    } else if (pathname === "/forgot-password") {
      setStep("auth")
      setAuthView("forgot")
    }
  }, [pathname])

  // Reset errors when changing step/authView
  useEffect(() => {
    setAuthError("")
    setPinSetupError("")
    setEnteredPin("")
    setConfirmPinVal("")
    setPinSetupStep("enter")
  }, [step, authView])

  // Reset onboarding flow when logged out (any source: admin, user, or auto-logout)
  useEffect(() => {
    if (!isLoggedIn) {
      setStep("onboarding")
      setAuthView("login")
      setOnboardingSlide(0)
      setAuthenticatedUser(null)
    }
  }, [isLoggedIn])

  // Handlers
  const handleNextSlide = () => {
    if (onboardingSlide < 2) {
      setOnboardingSlide(onboardingSlide + 1)
    } else {
      setStep("auth")
    }
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setAuthError("Email dan password harus diisi!")
      return
    }
    
    const staticAdminEmail = "imamariadi77@gmail.com"
    const staticUserEmail = "gamerapin139@gmail.com"
    const correctPassword = "persib1933"

    // Check static credentials first (offline fallback)
    if (email === staticAdminEmail && password === correctPassword) {
      setRole("admin")
      setAuthenticatedUser({
        name: "Imam Ariadi (Admin)",
        email: staticAdminEmail,
        username: "imam_admin",
        plan: "AI Premium"
      })
      setStep("pin_setup")
      return
    }

    if (email === staticUserEmail && password === correctPassword) {
      setRole("user")
      setAuthenticatedUser({
        name: "Imam Ariadi",
        email: staticUserEmail,
        username: "gamerapin139",
        plan: "Pro"
      })
      setStep("pin_setup")
      return
    }

    // Try backend API login
    const res = await loginUser(email, password)
    if (res.success) {
      setRole("user")
      setAuthenticatedUser(null)
      setStep("pin_setup")
      return
    }

    // Fallback to localStorage registered users (offline-first)
    let savedUsers: RegisteredUser[] = []
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_registered_users")
      if (saved) savedUsers = JSON.parse(saved)
    }

    const matchedUser = savedUsers.find(u => u.email === email && u.password === password)
    if (matchedUser) {
      setRole(matchedUser.role || "user")
      setAuthenticatedUser({
        name: matchedUser.name,
        email: matchedUser.email,
        username: matchedUser.username,
        plan: matchedUser.plan || "FREE"
      })
      setStep("pin_setup")
      return
    }

    setAuthError(res.error || "Email atau password salah!")
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !username || !password) {
      setAuthError("Semua field wajib diisi!")
      return
    }

    // Try backend API register
    const res = await registerUser(email, username, password)
    if (res.success) {
      setRole("user")
      setAuthenticatedUser(null)
      setStep("pin_setup")
      return
    }

    const staticAdminEmail = "imamariadi77@gmail.com"
    const staticUserEmail = "gamerapin139@gmail.com"

    // Fallback to localStorage (offline-first)
    let savedUsers: RegisteredUser[] = []
    if (typeof window !== "undefined") {
      const saved = storageService.getItem("nexai_registered_users")
      if (saved) savedUsers = JSON.parse(saved)
    }

    if (email === staticAdminEmail || email === staticUserEmail || savedUsers.some(u => u.email === email)) {
      setAuthError("Email sudah terdaftar!")
      return
    }

    // Save new user
    const newUser: RegisteredUser = {
      id: `u-${Date.now()}`,
      name,
      email,
      username,
      password,
      plan: "FREE",
      role: "user"
    }
    savedUsers.push(newUser)
    storageService.setItem("nexai_registered_users", JSON.stringify(savedUsers))

    // Add to adminUsers context
    addAdminUser({
      id: newUser.id || `u-${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
      joined: new Date().toISOString().split("T")[0],
      plan: "FREE",
      status: "ACTIVE",
      startedAt: new Date().toISOString().split("T")[0],
      expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      dailyAiQuota: 3,
      storageLimit: "50 MB"
    })

    // Authenticate
    setRole("user")
    setAuthenticatedUser({
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
      plan: "FREE"
    })
    setStep("pin_setup")
  }

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!forgotEmail) {
      setAuthError("Email harus diisi!")
      return
    }
    setForgotSent(true)
    setAuthError("")
  }

  // PIN Pad setup clicks
  const handleSetupPinClick = (num: string) => {
    if (pinSetupStep === "enter") {
      if (enteredPin.length < 4) {
        const nextPin = enteredPin + num
        setEnteredPin(nextPin)
        if (nextPin.length === 4) {
          setTimeout(() => {
            setPinSetupStep("confirm")
          }, 305)
        }
      }
    } else {
      if (confirmPinVal.length < 4) {
        const nextConfirm = confirmPinVal + num
        setConfirmPinVal(nextConfirm)
        if (nextConfirm.length === 4) {
          if (enteredPin === nextConfirm) {
            setTimeout(() => {
              setCustomPin(enteredPin)
              setStep("biometric_setup")
            }, 305)
          } else {
            setTimeout(() => {
              setPinSetupError("PIN tidak cocok! Silakan ulangi setup.")
              setEnteredPin("")
              setConfirmPinVal("")
              setPinSetupStep("enter")
            }, 305)
          }
        }
      }
    }
  }

  const handleSetupPinClear = () => {
    if (pinSetupStep === "enter") {
      setEnteredPin("")
    } else {
      setConfirmPinVal("")
    }
  }

  // Biometrics setup completion
  const handleCompleteBiometric = (enabled: boolean) => {
    login(role, authenticatedUser || undefined)
    if (role === "admin") {
      router.push("/admin")
    } else {
      router.push("/workspace")
    }
  }

  // Unlock pad click handler
  const handleUnlockPinClick = (num: string) => {
    if (pinUnlockVal.length < 4) {
      const nextUnlock = pinUnlockVal + num
      setPinUnlockVal(nextUnlock)
      setPinUnlockError(false)

      if (nextUnlock === customPin) {
        setTimeout(() => {
          unlockScreen()
          setPinUnlockVal("")
        }, 300)
      } else if (nextUnlock.length === 4) {
        setTimeout(() => {
          setPinUnlockError(true)
          setPinUnlockVal("")
        }, 300)
      }
    }
  }

  const handleUnlockBackspace = () => {
    setPinUnlockVal(pinUnlockVal.slice(0, -1))
  }

  const handleBiometricUnlock = () => {
    setBioScanning(true)
    setPinUnlockError(false)
    setTimeout(() => {
      setBioScanning(false)
      setBioSuccess(true)
      setTimeout(() => {
        unlockScreen()
        setBioSuccess(false)
      }, 1000)
    }, 1500)
  }

  // Onboarding carousel slide content
  const onboardingSlides = [
    {
      title: "Selamat Datang di NEXAI OS v2.2",
      desc: "Sistem Operasi Pribadi Cerdas yang dirancang untuk mengorganisasi produktivitas, tugas, proyek, dan pencapaian Anda dalam satu pengalaman visual yang menakjubkan.",
      icon: <Sparkles className="w-12 h-12 text-violet-500" />,
      color: "from-violet-600 to-indigo-650"
    },
    {
      title: "Rencana Anggaran & Fase Perjalanan",
      desc: "Kelola rencana travel dari awal menabung (Saving), target tercapai (Ready), trip berjalan (Active), hingga selesai (Completed). Saldo kas digital terintegrasi otomatis secara nyata.",
      icon: <Plane className="w-12 h-12 text-emerald-500" />,
      color: "from-emerald-600 to-teal-650"
    },
    {
      title: "Kapabilitas AI yang Terintegrasi Asli",
      desc: "Lupakan AI Center terpisah. Kecerdasan NEXAI kini tersemat langsung sebagai asisten pada tugas, roadmap goals, budget wishlist, dan milestones proyek Anda.",
      icon: <Layers className="w-12 h-12 text-pink-500" />,
      color: "from-pink-600 to-rose-650"
    }
  ]

  // Campaign popup visibility
  const [showCampaignPopup, setShowCampaignPopup] = useState(false)
  const hasShownPopupThisSession = useRef(false)

  useEffect(() => {
    if (isLoggedIn && isUnlocked && pathname !== "/admin") {
      const timer = setTimeout(() => {
        if (!hasShownPopupThisSession.current) {
          hasShownPopupThisSession.current = true
          setShowCampaignPopup(true)
        }
      }, 5000)
      return () => clearTimeout(timer)
    } else {
      setShowCampaignPopup(false)
    }
  }, [isLoggedIn, isUnlocked, pathname])

  useEffect(() => {
    if (!isLoggedIn || !isUnlocked || pathname === "/admin") return
    const checkSchedule = () => {
      const now = new Date()
      const h = now.getHours().toString().padStart(2, "0")
      const m = now.getMinutes().toString().padStart(2, "0")
      const time = `${h}:${m}`
      const reminderTimes = ["12:00", "21:00"]
      if (reminderTimes.includes(time) && !hasShownPopupThisSession.current) {
        const campaign = getNextCampaignForUser(currentUser.username)
        if (campaign) {
          hasShownPopupThisSession.current = true
          logCampaignView(campaign.id)
          logReminderAction(campaign.id, currentUser.username, "SENT")
          setShowCampaignPopup(true)
        }
      }
    }
    const interval = setInterval(checkSchedule, 60000)
    return () => clearInterval(interval)
  }, [isLoggedIn, isUnlocked, pathname, currentUser.username, getNextCampaignForUser, logCampaignView, logReminderAction])

  // PWA redirect: if running as installed PWA, landing pages redirect to /login
  useEffect(() => {
    if (typeof window !== "undefined") {
      const nav = window.navigator as Navigator & { standalone?: boolean }
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
      if (isStandalone && pathname?.startsWith("/landing")) {
        router.push("/login")
      }
    }
  }, [pathname, router])

  // RENDER: Not Logged In (Onboarding -> Login -> PIN Setup -> Biometric Setup)
  const isPublicRoute = pathname?.startsWith("/travel/share") || pathname?.startsWith("/trust") || pathname?.startsWith("/landing")

  if (isPublicRoute) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 flex flex-col">
        {children}
        <Footer />
      </div>
    )
  }

  return (
    <>
      {!isLoggedIn && (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
        {/* Glow BG */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-violet-600/10 blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />

        <div className="w-full max-w-md bg-white/5 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/10 dark:border-zinc-800/80 rounded-3xl p-8 shadow-2xl relative z-10">
          
          <AnimatePresence mode="wait">
            
            {/* STEP 1: ONBOARDING SLIDES */}
            {step === "onboarding" && (
              <motion.div
                key="onboarding"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="text-center space-y-6"
              >
                <div className="flex justify-center">
                  <div className="w-24 h-24 rounded-3xl bg-zinc-900/80 border border-zinc-850 flex items-center justify-center shadow-xl">
                    {onboardingSlides[onboardingSlide].icon}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-violet-400 tracking-wider">FITUR UTAMA</span>
                  <h2 className="text-xl font-black text-white leading-tight">
                    {onboardingSlides[onboardingSlide].title}
                  </h2>
                  <p className="text-xs text-zinc-400 font-semibold leading-relaxed px-4">
                    {onboardingSlides[onboardingSlide].desc}
                  </p>
                </div>

                {/* Dot Indicators */}
                <div className="flex gap-2 justify-center">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        idx === onboardingSlide ? "w-6 bg-violet-500" : "w-1.5 bg-zinc-800"
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNextSlide}
                  className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2"
                >
                  <span>{onboardingSlide === 2 ? "Setup Akun Sekarang" : "Lanjutkan"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* STEP 2: AUTH VIEW */}
            {step === "auth" && (
              <motion.div
                key="auth"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                {/* Branding */}
                <div className="flex flex-col items-center mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-900 flex items-center justify-center shadow-md mb-2 overflow-hidden">
                    <Image src="/assets/logonexai.webp" alt="Nexai" width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <h2 className="text-lg font-black tracking-tight text-white">NEXAI OS</h2>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Personal Intelligent Operating System</p>
                </div>

                {authView === "login" && (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <h3 className="text-sm font-bold text-white mb-2">Masuk ke Sistem</h3>
                    
                    {authError && (
                      <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl font-semibold">
                        {authError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Alamat Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Password</label>
                        <button
                          type="button"
                          onClick={() => setAuthView("forgot")}
                          className="text-[10px] font-black text-violet-400 hover:text-violet-300"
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
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 rounded-xl py-3 pl-11 pr-11 text-xs font-semibold text-white placeholder-zinc-650 outline-none transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-3.5 text-zinc-550 hover:text-zinc-400"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all duration-200"
                    >
                      Verifikasi Akun
                    </button>



                    <div className="text-center mt-5">
                      <p className="text-xs text-zinc-405 font-semibold">
                        Belum punya akun?{" "}
                        <button
                          type="button"
                          onClick={() => setAuthView("register")}
                          className="font-black text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          Daftar Baru
                        </button>
                      </p>
                    </div>
                  </form>
                )}

                {authView === "register" && (
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <h3 className="text-sm font-bold text-white mb-2">Buat Akun Baru</h3>

                    {authError && (
                      <div className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl font-semibold">
                        {authError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Nama Lengkap</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="text"
                          placeholder="Nama Lengkap"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Username</label>
                      <div className="relative">
                        <UserCheck className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="text"
                          placeholder="username_kamu"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Password</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none"
                        />
                      </div>
                    </div>

                    {/* Role select */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Pilih Role Awal</label>
                      <div className="grid grid-cols-2 gap-2 bg-zinc-950/60 p-1 rounded-xl border border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setRole("user")}
                          className={`py-2 text-[10px] font-black rounded-lg transition-all ${
                            role === "user" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          User Workspace
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole("admin")}
                          className={`py-2 text-[10px] font-black rounded-lg transition-all ${
                            role === "admin" ? "bg-emerald-600 text-white" : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          System Admin
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all"
                    >
                      Daftar Akun Baru
                    </button>

                    <div className="text-center mt-5">
                      <p className="text-xs text-zinc-405 font-semibold">
                        Sudah punya akun?{" "}
                        <button
                          type="button"
                          onClick={() => setAuthView("login")}
                          className="font-black text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          Masuk
                        </button>
                      </p>
                    </div>
                  </form>
                )}

                {authView === "forgot" && (
                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <h3 className="text-sm font-bold text-white mb-2">Lupa Password</h3>
                    <p className="text-xs text-zinc-400 font-semibold leading-relaxed">Masukkan email terdaftar. Kami akan mengirimkan mock link pemulihan akun Anda.</p>

                    {!forgotSent ? (
                      <>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                            <input
                              type="email"
                              placeholder="nama@email.com"
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              className="w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-xs font-semibold text-white placeholder-zinc-650 outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all"
                        >
                          Kirim Kode Reset
                        </button>
                      </>
                    ) : (
                      <div className="text-center space-y-4 py-2">
                        <div className="w-12 h-12 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mx-auto">
                          <Mail className="w-6 h-6" />
                        </div>
                        <h4 className="text-xs font-bold text-white">Email Terkirim</h4>
                        <p className="text-[11px] text-zinc-400 font-semibold max-w-xs mx-auto">
                          Mock link instruksi pemulihan telah dikirim ke <span className="text-white font-bold">{forgotEmail}</span>.
                        </p>
                      </div>
                    )}

                    <div className="text-center mt-6">
                      <button
                        type="button"
                        onClick={() => {
                          setForgotSent(false)
                          setAuthView("login")
                        }}
                        className="text-xs font-black text-zinc-400 hover:text-zinc-200"
                      >
                        Batal & Kembali ke Login
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            )}

            {/* STEP 3: MANDATORY PIN SETUP */}
            {step === "pin_setup" && (
              <motion.div
                key="pin_setup"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center"
              >
                <div className="w-12 h-12 rounded-full bg-violet-650/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>

                <h3 className="text-sm font-black text-white uppercase tracking-wider text-center">
                  {pinSetupStep === "enter" ? "Buat PIN Keamanan Baru" : "Konfirmasi PIN Keamanan Baru"}
                </h3>
                <p className="text-[10px] text-zinc-400 font-semibold text-center mt-1 max-w-xs leading-relaxed">
                  {pinSetupStep === "enter"
                    ? "Sistem NEXAI mewajibkan kode PIN 4-digit untuk mengamankan data terenkripsi lokal Anda."
                    : "Masukkan kembali 4-digit PIN Anda untuk memverifikasi kecocokan."}
                </p>

                {pinSetupError && (
                  <div className="text-[10px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-xl mt-3 text-center">
                    {pinSetupError}
                  </div>
                )}

                {/* Dot Indicators */}
                <div className="flex gap-4 justify-center my-6">
                  {[0, 1, 2, 3].map((idx) => {
                    const filled = pinSetupStep === "enter" ? idx < enteredPin.length : idx < confirmPinVal.length
                    return (
                      <div
                        key={idx}
                        className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                          filled
                            ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50"
                            : "bg-zinc-800"
                        }`}
                      />
                    )
                  })}
                </div>

                {/* PIN Pad */}
                <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] mt-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSetupPinClick(num)}
                      className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all text-white outline-none"
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button
                    type="button"
                    onClick={() => handleSetupPinClick("0")}
                    className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all text-white outline-none"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleSetupPinClear}
                    className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[10px] font-black text-zinc-400 outline-none"
                  >
                    Clear
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: OPTIONAL BIOMETRIC SETUP */}
            {step === "biometric_setup" && (
              <motion.div
                key="biometric_setup"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="text-center space-y-6"
              >
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-violet-600/10 border border-violet-500/20 text-violet-400 flex items-center justify-center shadow-xl">
                    <Fingerprint className="w-8 h-8" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">MANDATORY PIN BERHASIL DISIAPKAN</span>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Aktifkan Kunci Biometrik?</h3>
                  <p className="text-xs text-zinc-400 font-semibold leading-relaxed px-4">
                    Gunakan simulasi sensor wajah (Face ID) atau sidik jari (Touch ID) WebAuthn untuk login cepat berikutnya.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleCompleteBiometric(true)}
                    className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Aktifkan & Masuk ke Workspace</span>
                  </button>
                  <button
                    onClick={() => handleCompleteBiometric(false)}
                    className="w-full bg-transparent hover:bg-white/5 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl py-3 text-xs font-black transition-all"
                  >
                    Lewati Setup Biometrik
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    )}

    {/* RENDER: Logged In but Locked Screen (Decrypt UI view) */}
    {isLoggedIn && !isUnlocked && (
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
            <p className="text-xs text-zinc-500 mt-1">Sistem Terkunci • Masukkan PIN Anda</p>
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
                className="bg-emerald-955/20 border border-emerald-500/25 rounded-2xl p-4 w-full text-center text-xs font-semibold text-emerald-300 flex items-center justify-center gap-3 mb-6"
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
                  pinUnlockError
                    ? "bg-red-500 animate-bounce"
                    : idx < pinUnlockVal.length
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
                onClick={() => handleUnlockPinClick(num)}
                disabled={bioScanning || bioSuccess}
                className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 hover:border-white/10 flex items-center justify-center text-lg font-bold transition-all text-white outline-none"
              >
                {num}
              </button>
            ))}

            {/* Fingerprint shortcut */}
            <button
              onClick={handleBiometricUnlock}
              disabled={bioScanning || bioSuccess}
              title="Simulasi Face ID"
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-violet-400 outline-none"
            >
              <Fingerprint className="w-6 h-6" />
            </button>

            <button
              onClick={() => handleUnlockPinClick("0")}
              disabled={bioScanning || bioSuccess}
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 flex items-center justify-center text-lg font-bold transition-all text-white outline-none"
            >
              0
            </button>

            {/* Backspace */}
            <button
              onClick={handleUnlockBackspace}
              disabled={bioScanning || bioSuccess}
              className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all text-zinc-400 outline-none"
            >
              Clear
            </button>
          </div>
          
          <button
            onClick={handleBiometricUnlock}
            className="mt-8 text-xs font-bold text-violet-400 hover:text-violet-305 flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Simulasi Biometrik WebAuthn
          </button>
        </div>
      </div>
    )}

    {/* RENDER: Logged In and Unlocked (Show normal system workspace with TopNavbar and Sidebar) */}
    <div 
      className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300"
      style={{ display: (isLoggedIn && isUnlocked) ? "flex" : "none" }}
    >
      {pathname !== "/admin" && (
        <React.Suspense fallback={null}>
          <Navbar />
        </React.Suspense>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen ${pathname !== "/admin" ? "md:pl-64" : ""} transition-all duration-300`}>
        {pathname !== "/admin" && <TopNavbar />}
        {pathname !== "/admin" && <CampaignBanner />}
        <main className="flex-1 pb-28 md:pb-8">
          <div className={pathname !== "/admin" ? "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10" : "w-full"}>
            {children}
          </div>
        </main>
        {pathname !== "/admin" && <Footer />}
      </div>

      <PWARegister />

      {/* Campaign Engagement Popup */}
      <AnimatePresence>
        {showCampaignPopup && (
          <EngagementPopup onClose={() => setShowCampaignPopup(false)} />
        )}
      </AnimatePresence>
    </div>

    {/* GLOBAL AI QUOTA EXHAUSTED MODAL */}
    <AnimatePresence>
      {aiQuotaModal && aiQuotaModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-zinc-900 dark:text-white">
                  ⚠ Kuota AI Hari Ini Habis
                </h3>
                <p className="text-[10px] text-zinc-450 dark:text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                  Paket Anda: {aiQuotaModal.plan}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-zinc-650 dark:text-zinc-450 leading-relaxed font-semibold">
                Anda telah menggunakan seluruh kuota AI hari ini. Kuota akan diperbarui otomatis besok. Tetap produktif dengan NEXAI!
              </p>

              {/* Progress visual */}
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-850 rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                  <span>Penggunaan Hari Ini</span>
                  <span className="text-zinc-900 dark:text-white">
                    {aiQuotaModal.used} / {aiQuotaModal.limit} Requests
                  </span>
                </div>
                <div className="w-full bg-zinc-150 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full" style={{ width: `${Math.min(100, (aiQuotaModal.used / aiQuotaModal.limit) * 100)}%` }} />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              {aiQuotaModal.plan === "FREE" && (
                <button
                  onClick={() => {
                    setAIQuotaModal(null)
                    router.push("/billing")
                  }}
                  className="flex-1 nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  Upgrade ke Pro
                </button>
              )}
              <button
                onClick={() => setAIQuotaModal(null)}
                className="flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 rounded-xl py-3 text-xs font-bold transition-all"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  )
}
