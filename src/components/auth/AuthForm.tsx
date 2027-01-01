"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import { Mail, Key, User, UserCheck, Eye, EyeOff } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface Props {
  onLogin: (email: string, password: string) => Promise<void>
  onRegister: (name: string, email: string, username: string, password: string) => Promise<void>
  onForgotPassword: (email: string) => void
  authError: string
}

export default function AuthForm({ onLogin, onRegister, onForgotPassword, authError }: Props) {
  const [authView, setAuthView] = useState<"login" | "register" | "forgot">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotSent, setForgotSent] = useState(false)

  return (
    <motion.div
      key="auth"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.18 }}
    >
      <div className="flex flex-col items-center mb-7">
        <div className="w-12 h-12 rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)] flex items-center justify-center mb-3 overflow-hidden">
          <Image src="/assets/logonexai.webp" alt="Nexai" width={48} height={48} className="w-full h-full object-cover" />
        </div>
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">NexAI</h2>
        <p className="text-[13px] text-[var(--text-secondary)] mt-1 text-center">Personal Workspace</p>
      </div>

      {authView === "login" && (
        <form onSubmit={(e) => { e.preventDefault(); onLogin(email, password) }} className="space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Masuk ke Akun</h3>

          {authError && (
            <div className="text-[13px] bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] p-3 font-medium rounded-[10px]">
              {authError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Alamat Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type="email" placeholder="nama@email.com" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nx-input pl-10 min-h-[44px]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-[12px] font-medium text-[var(--text-secondary)]">Password</label>
              <button type="button" onClick={() => setAuthView("forgot")}
                className="text-[12px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] rounded-[6px] cursor-pointer">Lupa password?</button>
            </div>
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nx-input pl-10 pr-11 min-h-[44px]" />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-[7px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer z-10 focus-visible:outline-offset-0"
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}>
                {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
              </button>
            </div>
          </div>

          <button type="submit"
            className="w-full nx-button-primary min-h-[44px] font-medium mt-2">
            Masuk
          </button>

          <div className="text-center pt-3">
            <p className="text-[13px] text-[var(--text-secondary)]">
              Belum punya akun?{" "}
              <button type="button" onClick={() => setAuthView("register")}
                className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer">Daftar Baru</button>
            </p>
          </div>
        </form>
      )}

      {authView === "register" && (
        <form onSubmit={(e) => { e.preventDefault(); onRegister(name, email, username, password) }} className="space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Buat Akun Baru</h3>

          {authError && (
            <div className="text-[13px] bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] p-3 font-medium rounded-[10px]">
              {authError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Nama Lengkap</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type="text" placeholder="Nama Lengkap" value={name}
                onChange={(e) => setName(e.target.value)}
                className="nx-input pl-10 min-h-[44px]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type="email" placeholder="nama@email.com" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nx-input pl-10 min-h-[44px]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Username</label>
            <div className="relative">
              <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type="text" placeholder="username_kamu" value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="nx-input pl-10 min-h-[44px]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Password</label>
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
              <input type="password" placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nx-input pl-10 min-h-[44px]" />
            </div>
          </div>

          <button type="submit"
            className="w-full nx-button-primary min-h-[44px] font-medium mt-2">
            Daftar Akun Baru
          </button>

          <div className="text-center pt-3">
            <p className="text-[13px] text-[var(--text-secondary)]">
              Sudah punya akun?{" "}
              <button type="button" onClick={() => setAuthView("login")}
                className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer">Masuk</button>
            </p>
          </div>
        </form>
      )}

      {authView === "forgot" && (
        <form onSubmit={(e) => { e.preventDefault(); onForgotPassword(forgotEmail); setForgotSent(true) }} className="space-y-4">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Lupa Password</h3>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            Masukkan email terdaftar. Kami akan mengirimkan link pemulihan akun Anda.
          </p>

          {!forgotSent ? (
            <>
              <div className="space-y-1.5">
                <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                  <input type="email" placeholder="nama@email.com" value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="nx-input pl-10 min-h-[44px]" />
                </div>
              </div>
              <button type="submit"
                className="w-full nx-button-primary min-h-[44px] font-medium">
                Kirim Kode Reset
              </button>
            </>
          ) : (
            <div className="text-center space-y-3 py-2">
              <div className="w-11 h-11 bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center mx-auto rounded-full">
                <Mail className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">Email Terkirim</h4>
              <p className="text-[13px] text-[var(--text-secondary)] max-w-xs mx-auto">
                Link instruksi pemulihan telah dikirim ke <span className="font-medium text-[var(--text-primary)]">{forgotEmail}</span>.
              </p>
            </div>
          )}

          <div className="text-center pt-3">
            <button type="button" onClick={() => { setForgotSent(false); setAuthView("login") }}
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
              Kembali ke Login
            </button>
          </div>
        </form>
      )}
    </motion.div>
  )
}
