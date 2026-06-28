"use client"

import React, { useState, useEffect, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import Navbar from "@/components/Navbar"
import TopNavbar from "@/components/TopNavbar"
import PWARegister from "@/components/PWARegister"
import EngagementPopup from "@/components/EngagementPopup"
import CampaignBanner from "@/components/CampaignBanner"
import Footer from "@/components/Footer"
import ErrorBoundary from "@/components/ErrorBoundary"
import { 
  Lock, Eye, EyeOff, User, Mail, UserCheck, 
  Key, Fingerprint, Sparkles, Plane, Layers, Smartphone, 
  ArrowRight, ShieldCheck, ShieldAlert
} from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import { CategoryProvider } from "@/context/CategoryContext"
import RootDeviceLayout from "@/device/RootDeviceLayout"
import { useResponsive } from "@/design-system/mobile/hooks/useResponsive"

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
    isAuthReady, isLoggedIn, isUnlocked, hasLocalUnlockSetup, login, unlockScreen, 
    currentUser, customPin, setCustomPin,
    aiQuotaModal, setAIQuotaModal,
    getNextCampaignForUser, logCampaignView, logReminderAction,
    registerUser, loginUser
  } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const currentUsername = currentUser?.username || ""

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
  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password" || pathname === "/admin/login"
  const { isMobileOrTablet } = useResponsive()

  useEffect(() => {
    if (!isAuthReady || !isLoggedIn || !isAuthRoute) return
    if (pathname === "/admin/login") {
      router.replace("/admin")
    } else {
      router.replace("/workspace")
    }
  }, [isAuthReady, isLoggedIn, isAuthRoute, pathname, router])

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
    if (isAuthReady && !isLoggedIn) {
      setStep("onboarding")
      setAuthView("login")
      setOnboardingSlide(0)
      setAuthenticatedUser(null)
    }
  }, [isAuthReady, isLoggedIn])

  // Workspace mount log
  useEffect(() => {
    if (isLoggedIn && isUnlocked) {
      console.log('[WORKSPACE] Workspace mounted', {
        pathname,
        user: currentUser?.username,
      })
    }
  }, [isLoggedIn, isUnlocked, pathname, currentUser?.username])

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
    
    const res = await loginUser(email, password)
    if (res.success) {
      const loggedInUser = 'user' in res ? (res as { success: true; user: { name: string; email: string; username: string; plan: string } }).user : null
      setRole(loggedInUser?.username === "admin" ? "admin" : "user")
      if (loggedInUser) {
        setAuthenticatedUser({
          name: loggedInUser.name,
          email: loggedInUser.email,
          username: loggedInUser.username,
          plan: loggedInUser.plan || "Free",
        })
      } else {
        setAuthenticatedUser(null)
      }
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
      setAuthenticatedUser(null)
      setStep("pin_setup")
      return
    }

    setAuthError(res.error || "Registrasi gagal!")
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
  const handleCompleteBiometric = () => {
    login(role, authenticatedUser || undefined)
    if (role === "admin") {
      router.push("/admin")
    } else {
      router.push("/workspace")
    }
  }

  // Unlock pad click handler
  const handleUnlockPinClick = (num: string) => {
    if (!customPin) return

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
    if (!hasLocalUnlockSetup) return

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
    if (!isLoggedIn || !isUnlocked || pathname === "/admin" || !currentUsername) return
    const checkSchedule = () => {
      const now = new Date()
      const h = now.getHours().toString().padStart(2, "0")
      const m = now.getMinutes().toString().padStart(2, "0")
      const time = `${h}:${m}`
      const reminderTimes = ["12:00", "21:00"]
      if (reminderTimes.includes(time) && !hasShownPopupThisSession.current) {
        const campaign = getNextCampaignForUser(currentUsername)
        if (campaign) {
          hasShownPopupThisSession.current = true
          logCampaignView(campaign.id)
          logReminderAction(campaign.id, currentUsername, "SENT")
          setShowCampaignPopup(true)
        }
      }
    }
    const interval = setInterval(checkSchedule, 60000)
    return () => clearInterval(interval)
  }, [isLoggedIn, isUnlocked, pathname, currentUsername, getNextCampaignForUser, logCampaignView, logReminderAction])

  // PWA redirect: if running as installed PWA, landing pages redirect to /workspace
  useEffect(() => {
    if (typeof window !== "undefined") {
      const nav = window.navigator as Navigator & { standalone?: boolean }
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
      if (isStandalone && pathname?.startsWith("/landing")) {
        router.replace("/workspace")
      }
    }
  }, [pathname, router])

  // RENDER: Not Logged In (Onboarding -> Login -> PIN Setup -> Biometric Setup)
  const isPublicRoute = pathname?.startsWith("/travel/share") || pathname?.startsWith("/trust") || pathname?.startsWith("/landing") || pathname === "/login" || pathname === "/register" || pathname === "/forgot-password" || pathname?.startsWith("/admin/login")

  // Redirect to login pages when not logged in
  useEffect(() => {
    if (!isAuthReady || isLoggedIn || isPublicRoute) return
    if (pathname === "/admin" || pathname === "/admin/") {
      router.replace("/admin/login")
    } else if (pathname === "/workspace" || pathname === "/workspace/") {
      router.replace("/login")
    } else if (pathname === "/") {
      router.replace("/landing")
    }
  }, [isAuthReady, isLoggedIn, pathname, isPublicRoute, router])

  if (isPublicRoute) {
    return (
      <div className={cn("min-h-screen transition-colors duration-300 flex flex-col", colors.background.DEFAULT)}>
        {children}
        <Footer />
      </div>
    )
  }

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className={cn("w-10 h-10 border-2 border-violet-500 border-t-transparent animate-spin", radius.full)} />
          <p className={cn("text-xs font-bold", colors.text.muted)}>Menyiapkan sesi NEXAI...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {!isLoggedIn && (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
        {/* Glow BG */}
        <div className={cn("absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-violet-600/10 blur-[130px] pointer-events-none", radius.full)} />
        <div className={cn("absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-600/10 blur-[130px] pointer-events-none", radius.full)} />

        <div className={cn("w-full max-w-md bg-white/5 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/10 dark:border-zinc-800/80 relative z-10", radius["3xl"], shadows["2xl"])}>
          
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
                  <div className={cn("w-24 h-24 bg-zinc-900/80 border border-zinc-850 flex items-center justify-center", radius["3xl"], shadows.xl)}>
                    {onboardingSlides[onboardingSlide].icon}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-violet-400 tracking-wider">FITUR UTAMA</span>
                  <h2 className={cn("text-xl font-black leading-tight", colors.text.inverse)}>
                    {onboardingSlides[onboardingSlide].title}
                  </h2>
                  <p className={cn("text-xs font-semibold leading-relaxed px-4", colors.text.muted)}>
                    {onboardingSlides[onboardingSlide].desc}
                  </p>
                </div>

                {/* Dot Indicators */}
                <div className="flex gap-2 justify-center">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "h-1.5 transition-all duration-200",
                        radius.full,
                        idx === onboardingSlide ? "w-6 bg-violet-500" : "w-1.5 bg-zinc-800"
                      )}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNextSlide}
                  className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2", radius.xl, colors.text.inverse)}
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
                  <div className={cn("w-10 h-10 bg-zinc-900 flex items-center justify-center mb-2 overflow-hidden", radius["2xl"], shadows.md)}>
                    <Image src="/assets/logonexai.webp" alt="Nexai" width={40} height={40} className="w-full h-full object-cover" />
                  </div>
                  <h2 className={cn("text-lg font-black tracking-tight", colors.text.inverse)}>NEXAI OS</h2>
                  <p className={cn("text-[10px] mt-0.5", colors.text.secondary)}>Personal Intelligent Operating System</p>
                </div>

                {authView === "login" && (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Masuk ke Sistem</h3>
                    
                    {authError && (
                      <div className={cn("text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 font-semibold", radius.xl)}>
                        {authError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Alamat Email</label>
                      <div className="relative">
                        <Mail className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:ring-1 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", radius.input, colors.border.focus, colors.text.inverse)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
                        <button
                          type="button"
                          onClick={() => setAuthView("forgot")}
                          className="text-[10px] font-black text-violet-400 hover:text-violet-300"
                        >
                          Lupa?
                        </button>
                      </div>
                      <div className="relative">
                        <Key className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:ring-1 py-3 pl-11 pr-11 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", radius.input, colors.border.focus, colors.text.inverse)}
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
                      className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all duration-200", radius.xl, colors.text.inverse)}
                    >
                      Verifikasi Akun
                    </button>



                    <div className="text-center mt-5">
                      <p className={cn("text-xs font-semibold", colors.text.secondary)}>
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
                    <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Buat Akun Baru</h3>

                    {authError && (
                      <div className={cn("text-xs bg-red-500/10 border border-red-500/20 text-red-400 p-3 font-semibold", radius.xl)}>
                        {authError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Nama Lengkap</label>
                      <div className="relative">
                        <User className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type="text"
                          placeholder="Nama Lengkap"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Email</label>
                      <div className="relative">
                        <Mail className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Username</label>
                      <div className="relative">
                        <UserCheck className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type="text"
                          placeholder="username_kamu"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
                      <div className="relative">
                        <Key className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all", radius.xl, colors.text.inverse)}
                    >
                      Daftar Akun Baru
                    </button>

                    <div className="text-center mt-5">
                      <p className={cn("text-xs font-semibold", colors.text.secondary)}>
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
                    <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Lupa Password</h3>
                    <p className={cn("text-xs font-semibold leading-relaxed", colors.text.muted)}>Masukkan email terdaftar. Kami akan mengirimkan mock link pemulihan akun Anda.</p>

                    {!forgotSent ? (
                      <>
                        <div className="space-y-1.5">
                          <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Email Address</label>
                          <div className="relative">
                            <Mail className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                            <input
                              type="email"
                              placeholder="nama@email.com"
                              value={forgotEmail}
                              onChange={(e) => setForgotEmail(e.target.value)}
                              className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)}
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all", radius.xl, colors.text.inverse)}
                        >
                          Kirim Kode Reset
                        </button>
                      </>
                    ) : (
                      <div className="text-center space-y-4 py-2">
                        <div className={cn("w-12 h-12 bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mx-auto", radius.full)}>
                          <Mail className="w-6 h-6" />
                        </div>
                        <h4 className={cn("text-xs font-bold", colors.text.inverse)}>Email Terkirim</h4>
                        <p className={cn("text-[11px] font-semibold max-w-xs mx-auto", colors.text.muted)}>
                          Mock link instruksi pemulihan telah dikirim ke <span className={cn("font-bold", colors.text.inverse)}>{forgotEmail}</span>.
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
                        className={cn("text-xs font-black hover:text-zinc-200", colors.text.muted)}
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
                <div className={cn("w-12 h-12 bg-violet-650/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4", radius.full)}>
                  <ShieldCheck className="w-6 h-6" />
                </div>

                <h3 className={cn("text-sm font-black uppercase tracking-wider text-center", colors.text.inverse)}>
                  {pinSetupStep === "enter" ? "Buat PIN Keamanan Baru" : "Konfirmasi PIN Keamanan Baru"}
                </h3>
                <p className={cn("text-[10px] font-semibold text-center mt-1 max-w-xs leading-relaxed", colors.text.muted)}>
                  {pinSetupStep === "enter"
                    ? "Sistem NEXAI mewajibkan kode PIN 4-digit untuk mengamankan data terenkripsi lokal Anda."
                    : "Masukkan kembali 4-digit PIN Anda untuk memverifikasi kecocokan."}
                </p>

                {pinSetupError && (
                  <div className={cn("text-[10px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 mt-3 text-center", radius.xl)}>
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
                        className={cn(
                          "w-3.5 h-3.5 transition-all duration-150",
                          radius.full,
                          filled
                            ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50"
                            : "bg-zinc-800"
                        )}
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
                      className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all outline-none", radius.full, colors.text.inverse)}
                    >
                      {num}
                    </button>
                  ))}
                  <div />
                  <button
                    type="button"
                    onClick={() => handleSetupPinClick("0")}
                    className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 active:bg-violet-600/20 border border-white/5 flex items-center justify-center text-sm font-bold transition-all outline-none", radius.full, colors.text.inverse)}
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleSetupPinClear}
                    className={cn("w-14 h-14 bg-white/5 hover:bg-white/10 flex items-center justify-center text-[10px] font-black outline-none", radius.full, colors.text.muted)}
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
                  <div className={cn("w-16 h-16 bg-violet-600/10 border border-violet-500/20 text-violet-400 flex items-center justify-center", radius.full, shadows.xl)}>
                    <Fingerprint className="w-8 h-8" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">MANDATORY PIN BERHASIL DISIAPKAN</span>
                  <h3 className={cn("text-sm font-black uppercase tracking-wider", colors.text.inverse)}>Aktifkan Kunci Biometrik?</h3>
                  <p className={cn("text-xs font-semibold leading-relaxed px-4", colors.text.muted)}>
                    Gunakan simulasi sensor wajah (Face ID) atau sidik jari (Touch ID) WebAuthn untuk login cepat berikutnya.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => handleCompleteBiometric()}
                    className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all flex items-center justify-center gap-2", radius.xl, colors.text.inverse)}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Aktifkan & Masuk ke Workspace</span>
                  </button>
                  <button
                    onClick={() => handleCompleteBiometric()}
                    className={cn("w-full bg-transparent hover:bg-white/5 border border-zinc-800 hover:text-white py-3 text-xs font-black transition-all", radius.xl, colors.text.muted)}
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
    {isLoggedIn && !isUnlocked && hasLocalUnlockSetup && (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
        {/* Glow */}
        <div className={cn("absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] bg-violet-900/10 blur-[130px] pointer-events-none", radius.full)} />

        <div className="w-full max-w-sm flex flex-col items-center">
          {/* Top Lock Indicator */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-8 text-center"
          >
            <div className={cn("w-16 h-16 bg-white/5 border border-white/10 flex items-center justify-center text-violet-400 mx-auto relative mb-4", radius.full, shadows["2xl"])}>
              <Lock className="w-7 h-7" />
              {bioScanning && (
                <div className={cn("absolute inset-0 border-2 border-violet-500 border-t-transparent animate-spin", radius.full)} />
              )}
            </div>
            <h2 className={cn("text-xl font-bold", colors.text.inverse)}>{currentUser?.name || "NEXAI User"}</h2>
            <p className={cn("text-xs mt-1", colors.text.secondary)}>Sistem Terkunci • Masukkan PIN Anda</p>
          </motion.div>

          {/* Bio scanning panel */}
          <AnimatePresence>
            {bioScanning && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={cn("bg-violet-950/20 border border-violet-500/25 p-4 w-full text-center text-xs font-semibold text-violet-300 flex items-center justify-center gap-3 mb-6", radius["2xl"])}
              >
                <Fingerprint className="w-5 h-5 animate-pulse text-violet-400" />
                <span>Memindai Biometrik Sidik Jari / Wajah...</span>
              </motion.div>
            )}

            {bioSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("bg-emerald-955/20 border border-emerald-500/25 p-4 w-full text-center text-xs font-semibold text-emerald-300 flex items-center justify-center gap-3 mb-6", radius["2xl"])}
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
                className={cn(
                  "w-3.5 h-3.5 transition-all duration-150",
                  radius.full,
                  pinUnlockError
                    ? "bg-red-500 animate-bounce"
                    : idx < pinUnlockVal.length
                    ? "bg-violet-500 scale-110 shadow-lg shadow-violet-500/50"
                    : "bg-zinc-800"
                )}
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
                className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 hover:border-white/10 flex items-center justify-center text-lg font-bold transition-all outline-none", radius.full, colors.text.inverse)}
              >
                {num}
              </button>
            ))}

            {/* Fingerprint shortcut */}
            <button
              onClick={handleBiometricUnlock}
              disabled={bioScanning || bioSuccess}
              title="Simulasi Face ID"
              className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-violet-400 outline-none", radius.full)}
            >
              <Fingerprint className="w-6 h-6" />
            </button>

            <button
              onClick={() => handleUnlockPinClick("0")}
              disabled={bioScanning || bioSuccess}
              className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 active:bg-violet-605/20 border border-white/5 flex items-center justify-center text-lg font-bold transition-all outline-none", radius.full, colors.text.inverse)}
            >
              0
            </button>

            {/* Backspace */}
            <button
              onClick={handleUnlockBackspace}
              disabled={bioScanning || bioSuccess}
              className={cn("w-16 h-16 bg-white/5 hover:bg-white/10 flex items-center justify-center text-xs font-bold transition-all outline-none", radius.full, colors.text.muted)}
            >
              Clear
            </button>
          </div>
          
          <button
            onClick={handleBiometricUnlock}
            className={cn("mt-8 text-xs font-bold text-violet-400 hover:text-violet-305 flex items-center gap-1.5")}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Simulasi Biometrik WebAuthn
          </button>
        </div>
      </div>
    )}

    {/* RENDER: Logged In and Unlocked */}
    {isLoggedIn && isUnlocked && (
      isMobileOrTablet && pathname !== "/admin" ? (
        <CategoryProvider>
          <RootDeviceLayout>
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </RootDeviceLayout>
          <PWARegister />
          <AnimatePresence>
            {showCampaignPopup && (
              <EngagementPopup onClose={() => setShowCampaignPopup(false)} />
            )}
          </AnimatePresence>
        </CategoryProvider>
      ) : (
    <div className={cn("min-h-screen flex flex-col md:flex-row transition-colors duration-300", colors.background.DEFAULT)}>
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
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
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
    ))}

    {/* GLOBAL AI QUOTA EXHAUSTED MODAL */}
    <AnimatePresence>
      {aiQuotaModal && aiQuotaModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn("w-full max-w-md border p-6 space-y-6", radius["3xl"], shadows["2xl"], colors.background.card, colors.border.DEFAULT)}
          >
            <div className="flex items-center gap-3">
              <div className={cn("w-12 h-12 bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0", radius["2xl"])}>
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className={cn("text-sm font-black", colors.text.primary)}>
                  ⚠ Kuota AI Hari Ini Habis
                </h3>
                <p className={cn("text-[10px] font-bold uppercase tracking-wider mt-0.5", colors.text.secondary)}>
                  Paket Anda: {aiQuotaModal.plan}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className={cn("text-xs leading-relaxed font-semibold", colors.text.secondary)}>
                Anda telah menggunakan seluruh kuota AI hari ini. Kuota akan diperbarui otomatis besok. Tetap produktif dengan NEXAI!
              </p>

              {/* Progress visual */}
              <div className={cn("border p-4 space-y-2", radius["2xl"], colors.background.sidebar, colors.border.light)}>
                <div className={cn("flex justify-between items-center text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>
                  <span>Penggunaan Hari Ini</span>
                  <span className={cn(colors.text.primary)}>
                    {aiQuotaModal.used} / {aiQuotaModal.limit} Requests
                  </span>
                </div>
                <div className={cn("w-full h-2.5 overflow-hidden", radius.full, colors.background.sidebar)}>
                  <div className={cn("bg-gradient-to-r from-amber-500 to-orange-500 h-full", radius.full)} style={{ width: `${Math.min(100, (aiQuotaModal.used / aiQuotaModal.limit) * 100)}%` }} />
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
                  className={cn("flex-1 nx-btn-primary nx-btn-primary-glow py-3 text-xs font-bold transition-all flex items-center justify-center gap-1.5", radius.xl, colors.text.inverse)}
                >
                  <Sparkles className="w-4 h-4" />
                  Upgrade ke Pro
                </button>
              )}
              <button
                onClick={() => setAIQuotaModal(null)}
                className={cn("flex-1 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 py-3 text-xs font-bold transition-all", radius.xl, colors.text.secondary)}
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
