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
    <div className="min-h-screen flex items-center justify-center p-4 font-sans bg-[var(--background)] text-[var(--text-primary)]">
      <div className="w-full max-w-[400px] bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-8 shadow-[var(--shadow-elevated)]">
        <div className="flex flex-col items-center mb-7">
          <div className="w-12 h-12 flex items-center justify-center mb-3 overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface-secondary)]">
            <Image src={logo} alt={logoAlt} width={48} height={48} className="w-full h-full object-cover" />
          </div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--text-primary)]">{title}</h2>
          <p className="text-[13px] text-[var(--text-secondary)] mt-1 text-center">{subtitle}</p>
        </div>

        {authView === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Masuk ke Akun</h3>

            {authError && (
              <div className="text-[13px] p-3 font-medium bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] rounded-[10px]">
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Alamat Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nx-input pl-10 min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[12px] font-medium text-[var(--text-secondary)]">Password</label>
                <button
                  type="button"
                  onClick={() => setAuthView("forgot")}
                  className="text-[12px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] rounded-[6px] cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nx-input pl-10 pr-11 min-h-[44px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-[7px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer z-10 focus-visible:outline-offset-0"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.75} /> : <Eye className="w-4 h-4" strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full nx-button-primary min-h-[44px] font-medium mt-2"
            >
              {loading ? "Memverifikasi..." : "Masuk"}
            </button>

            <div className="text-center pt-3">
              <p className="text-[13px] text-[var(--text-secondary)]">
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setAuthView("register")}
                  className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer"
                >
                  Daftar Baru
                </button>
              </p>
            </div>
          </form>
        )}

        {authView === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Buat Akun Baru</h3>

            {authError && (
              <div className="text-[13px] p-3 font-medium bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] rounded-[10px]">
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type="text"
                  placeholder="Nama Lengkap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="nx-input pl-10 min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nx-input pl-10 min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Username</label>
              <div className="relative">
                <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type="text"
                  placeholder="username_kamu"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="nx-input pl-10 min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Password</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)] pointer-events-none z-10" strokeWidth={1.75} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nx-input pl-10 min-h-[44px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full nx-button-primary min-h-[44px] font-medium mt-2"
            >
              {loading ? "Mendaftarkan..." : "Daftar Akun Baru"}
            </button>

            <div className="text-center pt-3">
              <p className="text-[13px] text-[var(--text-secondary)]">
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setAuthView("login")}
                  className="font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer"
                >
                  Masuk
                </button>
              </p>
            </div>
          </form>
        )}

        {authView === "forgot" && (
          <form onSubmit={handleForgot} className="space-y-4">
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
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="nx-input pl-10 min-h-[44px]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full nx-button-primary min-h-[44px] font-medium"
                >
                  Kirim Kode Reset
                </button>
              </>
            ) : (
              <div className="text-center space-y-3 py-2">
                <div className="w-11 h-11 flex items-center justify-center mx-auto bg-[var(--accent-subtle)] text-[var(--accent)] rounded-full">
                  <Mail className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h4 className="text-[14px] font-semibold text-[var(--text-primary)]">Email Terkirim</h4>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-xs mx-auto">
                  Link instruksi pemulihan telah dikirim ke{" "}
                  <span className="font-medium text-[var(--text-primary)]">{forgotEmail}</span>.
                </p>
              </div>
            )}

            <div className="text-center pt-3">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Kembali ke Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
