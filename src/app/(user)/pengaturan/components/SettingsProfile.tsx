"use client"

import React, { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"
import { Check, AlertCircle, Camera, Loader2 } from "lucide-react"

const timezones = [
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "Asia/Jakarta", label: "Asia/Jakarta (WIB - GMT+7)" },
  { value: "Asia/Makassar", label: "Asia/Makassar (WITA - GMT+8)" },
  { value: "Asia/Jayapura", label: "Asia/Jayapura (WIT - GMT+9)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT - GMT+8)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (JST - GMT+9)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST - GMT+0/+1)" },
  { value: "America/New_York", label: "America/New_York (EST/EDT - GMT-5/-4)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (PST/PDT - GMT-8/-7)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (AEST/AEDT - GMT+10/+11)" },
]

const dateFormats = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY (Misal: 29/06/2026)" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY (Misal: 06/29/2026)" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD (Misal: 2026-06-29)" },
  { value: "DD MMM YYYY", label: "DD MMM YYYY (Misal: 29 Jun 2026)" },
]


export default function SettingsProfile() {
  const { currentUser, userSettings, updateProfile, updateUser, updateSettings } = useApp()
  const [name, setName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)
  const [bio, setBio] = useState(currentUser.bio)
  const [theme, setTheme] = useState(userSettings.theme)
  const [language, setLanguage] = useState(userSettings.language)
  const [currency, setCurrency] = useState(userSettings.currency)
  const [timezone, setTimezone] = useState(userSettings.timezone)
  const [dateFormat, setDateFormat] = useState(userSettings.dateFormat)
  const [saveProfileSuccess, setSaveProfileSuccess] = useState(false)
  const [saveProfileError, setSaveProfileError] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Ukuran file maksimal 5MB")
      return
    }

    setIsUploading(true)
    setUploadError("")

    try {
      const webpBlob = await new Promise<Blob>((resolve, reject) => {
        const img = new Image()
        img.src = URL.createObjectURL(file)
        img.onload = () => {
          const canvas = document.createElement("canvas")
          const maxDim = 512
          let width = img.width
          let height = img.height

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width)
              width = maxDim
            } else {
              width = Math.round((width * maxDim) / height)
              height = maxDim
            }
          }

          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext("2d")
          if (!ctx) {
            reject(new Error("Canvas context is null"))
            return
          }

          ctx.drawImage(img, 0, 0, width, height)
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error("Blob conversion failed"))
              }
            },
            "image/webp",
            0.85
          )
        }
        img.onerror = () => {
          reject(new Error("Gagal membaca file gambar"))
        }
      })

      const formData = new FormData()
      formData.append("file", webpBlob, `${currentUser.username}_avatar.webp`)

      const token = typeof window !== "undefined" ? localStorage.getItem("nexai_access_token") : ""
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })

      const resData = await response.json()
      if (resData.success && resData.data?.avatar) {
        await updateProfile({ avatar: resData.data.avatar })
      } else {
        setUploadError(resData.error || "Gagal mengunggah foto profil")
      }
    } catch (err: any) {
      setUploadError(err.message || "Gagal memproses foto profil")
    } finally {
      setIsUploading(false)
    }
  }

  useEffect(() => {
    setName(currentUser.name)
    setUsername(currentUser.username)
    setBio(currentUser.bio)
    setTheme(userSettings.theme)
    setLanguage(userSettings.language)
    setCurrency(userSettings.currency)
    setTimezone(userSettings.timezone)
    setDateFormat(userSettings.dateFormat)
  }, [currentUser.name, currentUser.username, currentUser.bio, userSettings])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveProfileError("")
    setSaveProfileSuccess(false)

    try {
      const [profileRes, userRes, settingsRes] = await Promise.all([
        updateProfile({ name, bio }),
        updateUser({ username }),
        updateSettings({
          theme,
          language,
          currency,
          timezone,
          dateFormat,
        }),
      ])

      if (profileRes.success && userRes.success && settingsRes.success) {
        setSaveProfileSuccess(true)
        setTimeout(() => setSaveProfileSuccess(false), 2000)
        return
      }

      const errorMessage =
        profileRes.error ||
        userRes.error ||
        "Gagal memperbarui profil."
      setSaveProfileError(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
      <h3 className="text-xs font-bold text-zinc-900 dark:text-white mb-4">Informasi Profil</h3>

      <form onSubmit={handleSaveProfile} className="space-y-4">
        {/* Avatar Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-150 dark:border-zinc-850 rounded-2xl mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-extrabold text-lg text-white shadow-md border border-zinc-205 dark:border-zinc-805 overflow-hidden shrink-0 relative group">
            {currentUser.avatar && currentUser.avatar.startsWith("/") ? (
              <img
                src={currentUser.avatar}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser.avatar
            )}
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1.5 justify-center sm:justify-start">
              <Camera className="w-4 h-4 text-violet-500" />
              Foto Profil
            </h4>
            <p className="text-[9px] text-zinc-400 font-semibold leading-relaxed">
              Pilih foto baru. Otomatis dikonversi ke WebP untuk menghemat penyimpanan. Max 5MB.
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-1">
              <label
                className={`cursor-pointer bg-violet-600 hover:bg-violet-500 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all shadow-sm select-none ${
                  isUploading ? "opacity-60 cursor-not-allowed" : ""
                }`}
              >
                {isUploading ? "Mengunggah..." : "Pilih Foto"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
              {uploadError && (
                <span className="text-[9px] font-bold text-red-500">{uploadError}</span>
              )}
            </div>
          </div>
        </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Lengkap</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
          </div>
          <div className="space-y-1.5 hidden">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Paket Akun (Plan)</label>
            <input
              type="text"
              value={`${currentUser.plan} Plan`}
              disabled
              className="w-full bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs font-bold text-zinc-500 dark:text-zinc-400 outline-none cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Bio Singkat</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none resize-none"
          />
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tema</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as typeof theme)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            >
              <option value="SYSTEM">System</option>
              <option value="LIGHT">Light</option>
              <option value="DARK">Dark</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Bahasa</label>
            <input
              type="text"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Currency</label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            >
              {(timezones.some((t) => t.value === timezone)
                ? timezones
                : [{ value: timezone, label: timezone }, ...timezones]
              ).map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Format Tanggal</label>
            <select
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            >
              {(dateFormats.some((d) => d.value === dateFormat)
                ? dateFormats
                : [{ value: dateFormat, label: dateFormat }, ...dateFormats]
              ).map((df) => (
                <option key={df.value} value={df.value}>
                  {df.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          {saveProfileError && (
            <span className="text-[10px] font-bold text-red-500 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" /> {saveProfileError}
            </span>
          )}
          {saveProfileSuccess && (
            <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Profil berhasil diperbarui!
            </span>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="ml-auto nx-btn-primary-solid text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  )
}
