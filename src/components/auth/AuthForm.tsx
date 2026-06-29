"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex flex-col items-center mb-6">
        <div className={cn("w-10 h-10 bg-zinc-900 flex items-center justify-center mb-2 overflow-hidden", radius["2xl"], shadows.md)}>
          <Image src="/assets/logonexai.webp" alt="Nexai" width={40} height={40} className="w-full h-full object-cover" />
        </div>
        <h2 className={cn("text-lg font-black tracking-tight", colors.text.inverse)}>NEXAI OS</h2>
        <p className={cn("text-[10px] mt-0.5", colors.text.secondary)}>Personal Intelligent Operating System</p>
      </div>

      {authView === "login" && (
        <form onSubmit={(e) => { e.preventDefault(); onLogin(email, password) }} className="space-y-4">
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
              <input type="email" placeholder="nama@email.com" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:ring-1 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", radius.input, colors.border.focus, colors.text.inverse)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
              <button type="button" onClick={() => setAuthView("forgot")}
                className="text-[10px] font-black text-violet-400 hover:text-violet-300">Lupa?</button>
            </div>
            <div className="relative">
              <Key className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
              <input type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:ring-1 py-3 pl-11 pr-11 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", radius.input, colors.border.focus, colors.text.inverse)} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-zinc-550 hover:text-zinc-400">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit"
            className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all duration-200", radius.xl, colors.text.inverse)}>
            Verifikasi Akun
          </button>

          <div className="text-center mt-5">
            <p className={cn("text-xs font-semibold", colors.text.secondary)}>
              Belum punya akun?{" "}
              <button type="button" onClick={() => setAuthView("register")}
                className="font-black text-violet-400 hover:text-violet-300 transition-colors">Daftar Baru</button>
            </p>
          </div>
        </form>
      )}

      {authView === "register" && (
        <form onSubmit={(e) => { e.preventDefault(); onRegister(name, email, username, password) }} className="space-y-4">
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
              <input type="text" placeholder="Nama Lengkap" value={name}
                onChange={(e) => setName(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Email</label>
            <div className="relative">
              <Mail className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
              <input type="email" placeholder="nama@email.com" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Username</label>
            <div className="relative">
              <UserCheck className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
              <input type="text" placeholder="username_kamu" value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
            <div className="relative">
              <Key className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
              <input type="password" placeholder="••••••••" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)} />
            </div>
          </div>

          <button type="submit"
            className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all", radius.xl, colors.text.inverse)}>
            Daftar Akun Baru
          </button>

          <div className="text-center mt-5">
            <p className={cn("text-xs font-semibold", colors.text.secondary)}>
              Sudah punya akun?{" "}
              <button type="button" onClick={() => setAuthView("login")}
                className="font-black text-violet-400 hover:text-violet-300 transition-colors">Masuk</button>
            </p>
          </div>
        </form>
      )}

      {authView === "forgot" && (
        <form onSubmit={(e) => { e.preventDefault(); onForgotPassword(forgotEmail); setForgotSent(true) }} className="space-y-4">
          <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Lupa Password</h3>
          <p className={cn("text-xs font-semibold leading-relaxed", colors.text.muted)}>
            Masukkan email terdaftar. Kami akan mengirimkan mock link pemulihan akun Anda.
          </p>

          {!forgotSent ? (
            <>
              <div className="space-y-1.5">
                <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Email Address</label>
                <div className="relative">
                  <Mail className={cn("absolute left-3.5 top-3.5 w-4 h-4", colors.text.secondary)} />
                  <input type="email" placeholder="nama@email.com" value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className={cn("w-full bg-zinc-950/40 border border-zinc-800 focus:border-violet-500 py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", radius.xl, colors.text.inverse)} />
                </div>
              </div>
              <button type="submit"
                className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all", radius.xl, colors.text.inverse)}>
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
            <button type="button" onClick={() => { setForgotSent(false); setAuthView("login") }}
              className={cn("text-xs font-black hover:text-zinc-200", colors.text.muted)}>
              Batal & Kembali ke Login
            </button>
          </div>
        </form>
      )}
    </motion.div>
  )
}
