"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/context/AppContext"
import { AnimatePresence } from "framer-motion"
import { cn } from "@/design-system/shared/utilities/cn"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import OnboardingCarousel from "@/components/onboarding/OnboardingCarousel"
import AuthForm from "@/components/auth/AuthForm"
import PinSetup from "@/components/auth/PinSetup"
import BiometricSetup from "@/components/auth/BiometricSetup"

const AuthGate = React.memo(function AuthGate() {
  const { loginUser, registerUser, login, setCustomPin } = useApp()
  const router = useRouter()

  const [step, setStep] = useState<"onboarding" | "auth" | "pin_setup" | "biometric_setup">("onboarding")
  const [onboardingSlide, setOnboardingSlide] = useState(0)
  const [authError, setAuthError] = useState("")
  const [pinError, setPinError] = useState("")
  const [role, setRole] = useState<"user" | "admin">("user")
  const [authenticatedUser, setAuthenticatedUser] = useState<{ name: string; email: string; username: string; plan: string } | null>(null)

  useEffect(() => {
    setAuthError("")
    setPinError("")
  }, [step])

  const handleNextSlide = () => {
    if (onboardingSlide < 2) {
      setOnboardingSlide(onboardingSlide + 1)
    } else {
      setStep("auth")
    }
  }

  const toErrorString = (err: unknown) => {
    if (typeof err === 'string') return err
    if (err && typeof err === 'object') {
      const obj = err as Record<string, unknown>
      return (obj.message as string) || (obj.details as string) || JSON.stringify(obj)
    }
    return 'Terjadi kesalahan'
  }

  const handleLogin = async (email: string, password: string) => {
    if (!email || !password) { setAuthError("Email dan password harus diisi!"); return }
    const res = await loginUser(email, password)
    if (res.success) {
      const user = 'user' in res ? (res as any).user : null
      const resolvedUser = user ? {
        name: user.name,
        email: user.email,
        username: user.username,
        plan: user.plan || "Free",
      } : null

      setRole(resolvedUser?.username === "admin" ? "admin" : "user")
      if (resolvedUser) setAuthenticatedUser(resolvedUser)

      // Login hanya memvalidasi kredensial, bukan membuat PIN baru.
      login(resolvedUser?.username === "admin" ? "admin" : "user", resolvedUser || undefined)
      router.push(resolvedUser?.username === "admin" ? "/admin" : "/workspace")
    } else {
      setAuthError(toErrorString(res.error) || "Email atau password salah!")
    }
  }

  const handleRegister = async (name: string, email: string, username: string, password: string) => {
    if (!name || !email || !username || !password) { setAuthError("Semua field wajib diisi!"); return }
    const res = await registerUser(email, username, password)
    if (res.success) {
      setStep("pin_setup")
    } else {
      setAuthError(toErrorString(res.error) || "Registrasi gagal!")
    }
  }

  const handleForgot = (email: string) => {}

  const handlePinSet = (pin: string) => {
    setCustomPin(pin)
    setStep("biometric_setup")
  }

  const handleComplete = () => {
    login(role, authenticatedUser || undefined)
    router.push(role === "admin" ? "/admin" : "/workspace")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden select-none">
      <div className={cn("absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-violet-600/10 blur-[130px] pointer-events-none", radius.full)} />
      <div className={cn("absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-600/10 blur-[130px] pointer-events-none", radius.full)} />

      <div className={cn("w-full max-w-md bg-white/5 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/10 dark:border-zinc-800/80 relative z-10", radius["3xl"], shadows["2xl"])}>
        <AnimatePresence mode="wait">
          {step === "onboarding" && <OnboardingCarousel slide={onboardingSlide} onNext={handleNextSlide} />}
          {step === "auth" && <AuthForm onLogin={handleLogin} onRegister={handleRegister} onForgotPassword={handleForgot} authError={authError} />}
          {step === "pin_setup" && <PinSetup onPinSet={handlePinSet} pinError={pinError} onErrorClear={() => setPinError("")} />}
          {step === "biometric_setup" && <BiometricSetup onComplete={handleComplete} />}
        </AnimatePresence>
      </div>
    </div>
  )
})

export default AuthGate
