"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useApp } from "@/context/AppContext"
import { Mail, Key, User, UserCheck, Eye, EyeOff } from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"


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

  const toErrorString = (err: unknown) => {
    if (typeof err === 'string') return err
    if (err && typeof err === 'object') {
      const obj = err as Record<string, unknown>
      return (obj.message as string) || (obj.details as string) || JSON.stringify(obj)
    }
    return 'Terjadi kesalahan'
  }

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
      setAuthError(toErrorString(res.error) || "Email atau password salah!")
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
      setAuthError(toErrorString(res.error) || "Registrasi gagal!")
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
    <div className={cn("min-h-screen flex items-center justify-center p-4 font-sans relative overflow-hidden", colors.background.DEFAULT, colors.text.inverse)}>
      <div className={cn("absolute top-[-20%] left-[-20%] w-[60%] h-[60%] blur-[130px] pointer-events-none", radius.full, colors.primary.bg + "/10")} />
      <div className={cn("absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] blur-[130px] pointer-events-none", radius.full, "bg-indigo-600/10")} />

      <div className={cn("w-full max-w-md backdrop-blur-2xl p-8 relative z-10", colors.background.card + "/5", "dark:bg-zinc-900/40 border border-white/10 dark:border-zinc-800/80", radius["3xl"], shadows.modal)}>
        <div className="flex flex-col items-center mb-6">
          <div className={cn("w-10 h-10 flex items-center justify-center mb-2 overflow-hidden", colors.surface.DEFAULT, radius.card, shadows.md)}>
            <Image src={logo} alt={logoAlt} width={40} height={40} className="w-full h-full object-cover" />
          </div>
          <h2 className={cn("text-lg font-black tracking-tight", colors.text.inverse)}>{title}</h2>
          <p className={cn("text-[10px] mt-0.5", colors.text.secondary)}>{subtitle}</p>
        </div>

        {authView === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Masuk ke Sistem</h3>

            {authError && (
              <div className={cn("text-xs p-3 font-semibold", colors.danger.bg + "/10", "border", colors.danger.border + "/20", colors.danger.text, radius.xl)}>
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
                  className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", "bg-zinc-950/40", "border border-zinc-800", colors.border.focus, "focus:ring-1", colors.primary.ring, radius.xl, colors.text.inverse)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className={cn("text-[10px] font-black uppercase tracking-wider", colors.text.muted)}>Password</label>
                <button
                  type="button"
                  onClick={() => setAuthView("forgot")}
                  className={cn("text-[10px] font-black", colors.text.link)}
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
                  className={cn("w-full py-3 pl-11 pr-11 text-xs font-semibold placeholder-zinc-650 outline-none transition-colors", "bg-zinc-950/40", "border border-zinc-800", colors.border.focus, "focus:ring-1", colors.primary.ring, radius.xl, colors.text.inverse)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={cn("absolute right-3.5 top-3.5 hover:text-zinc-400", "text-zinc-550")}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all duration-200 disabled:opacity-50", colors.text.inverse, radius.xl)}
            >
              {loading ? "Memverifikasi..." : "Verifikasi Akun"}
            </button>

            <div className="text-center mt-5">
              <p className={cn("text-xs font-semibold", "text-zinc-405")}>
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setAuthView("register")}
                  className={cn("font-black transition-colors", colors.text.link)}
                >
                  Daftar Baru
                </button>
              </p>
            </div>
          </form>
        )}

        {authView === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <h3 className={cn("text-sm font-bold mb-2", colors.text.inverse)}>Buat Akun Baru</h3>

            {authError && (
              <div className={cn("text-xs p-3 font-semibold", colors.danger.bg + "/10", "border", colors.danger.border + "/20", colors.danger.text, radius.xl)}>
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
                  className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", "bg-zinc-950/40 border border-zinc-800", colors.border.focus, radius.xl, colors.text.inverse)}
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
                  className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", "bg-zinc-950/40 border border-zinc-800", colors.border.focus, radius.xl, colors.text.inverse)}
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
                  className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", "bg-zinc-950/40 border border-zinc-800", colors.border.focus, radius.xl, colors.text.inverse)}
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
                  className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", "bg-zinc-950/40 border border-zinc-800", colors.border.focus, radius.xl, colors.text.inverse)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all disabled:opacity-50", colors.text.inverse, radius.xl)}
            >
              {loading ? "Mendaftarkan..." : "Daftar Akun Baru"}
            </button>

            <div className="text-center mt-5">
              <p className={cn("text-xs font-semibold", "text-zinc-405")}>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setAuthView("login")}
                  className={cn("font-black transition-colors", colors.text.link)}
                >
                  Masuk
                </button>
              </p>
            </div>
          </form>
        )}

        {authView === "forgot" && (
          <form onSubmit={handleForgot} className="space-y-4">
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
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className={cn("w-full py-3 pl-11 pr-4 text-xs font-semibold placeholder-zinc-650 outline-none", "bg-zinc-950/40 border border-zinc-800", colors.border.focus, radius.xl, colors.text.inverse)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn("w-full nx-btn-primary nx-btn-primary-glow py-3.5 text-xs font-black transition-all", colors.text.inverse, radius.xl)}
                >
                  Kirim Kode Reset
                </button>
              </>
            ) : (
              <div className="text-center space-y-4 py-2">
                <div className={cn("w-12 h-12 flex items-center justify-center mx-auto", colors.primary.bg + "/10", "border", colors.primary.border + "/20", colors.primary.text, radius.full)}>
                  <Mail className="w-6 h-6" />
                </div>
                <h4 className={cn("text-xs font-bold", colors.text.inverse)}>Email Terkirim</h4>
                <p className={cn("text-[11px] font-semibold max-w-xs mx-auto", colors.text.muted)}>
                  Mock link instruksi pemulihan telah dikirim ke{" "}
                  <span className={cn("font-bold", colors.text.inverse)}>{forgotEmail}</span>.
                </p>
              </div>
            )}

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={handleBackToLogin}
                className={cn("text-xs font-black hover:text-zinc-200", colors.text.muted)}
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
