"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useApp } from "@/context/AppContext"
import { Mail, Key, User, UserCheck, Eye, EyeOff } from "lucide-react"

interface Props {
  redirectTo: string
  logo: string
  logoAlt: string
  title: string
  subtitle: string
}

export default function AuthForm({ redirectTo, logo, logoAlt, title, subtitle }: Props) {
  const { loginUser, registerUser, login } = useApp()
  const router = useRouter()

  const [authView, setAuthView] = useState<"login" | "register" | "forgot">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState("")
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotSent, setForgotSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setAuthError("Email dan password harus diisi!")
      return
    }
    setLoading(true)
    setAuthError("")
    const res = await loginUser(email, password)
    if (res.success) {
      login(res.data?.user?.username === "admin" ? "admin" : "user", res.data?.user || undefined)
      router.push(redirectTo)
    } else {
      setAuthError(res.error || "Email atau password salah!")
    }
    setLoading(false)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || !username || !password) {
      setAuthError("Semua field wajib diisi!")
      return
    }
    setLoading(true)
    setAuthError("")
    const res = await registerUser(email, username, password)
    if (res.success) {
      login("user", { name, email, username, plan: "Free" })
      router.push(redirectTo)
    } else {
      setAuthError(res.error || "Registrasi gagal!")
    }
    setLoading(false)
  }

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault()
    if (!forgotEmail) {
      setAuthError("Email harus diisi!")
      return
    }
    setForgotSent(true)
    setAuthError("")
  }

  const handleBackToLogin = () => {
    setForgotSent(false)
    setAuthView("login")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-violet-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />

      <div className="w-full max-w-md bg-white/5 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/10 dark:border-zinc-800/80 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="flex flex-col items-center mb-6">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 flex items-center justify-center shadow-md mb-2 overflow-hidden">
            <Image src={logo} alt={logoAlt} width={40} height={40} className="w-full h-full object-cover" />
          </div>
          <h2 className="text-lg font-black tracking-tight text-white">{title}</h2>
          <p className="text-[10px] text-zinc-500 mt-0.5">{subtitle}</p>
        </div>

        {authView === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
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
              disabled={loading}
              className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all duration-200 disabled:opacity-50"
            >
              {loading ? "Memverifikasi..." : "Verifikasi Akun"}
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
          <form onSubmit={handleRegister} className="space-y-4">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full nx-btn-primary nx-btn-primary-glow text-white rounded-xl py-3.5 text-xs font-black transition-all disabled:opacity-50"
            >
              {loading ? "Mendaftarkan..." : "Daftar Akun Baru"}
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
          <form onSubmit={handleForgot} className="space-y-4">
            <h3 className="text-sm font-bold text-white mb-2">Lupa Password</h3>
            <p className="text-xs text-zinc-400 font-semibold leading-relaxed">
              Masukkan email terdaftar. Kami akan mengirimkan mock link pemulihan akun Anda.
            </p>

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
                  Mock link instruksi pemulihan telah dikirim ke{" "}
                  <span className="text-white font-bold">{forgotEmail}</span>.
                </p>
              </div>
            )}

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="text-xs font-black text-zinc-400 hover:text-zinc-200"
              >
                Batal & Kembali ke Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
