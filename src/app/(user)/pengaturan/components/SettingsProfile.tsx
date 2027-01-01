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
  const { currentUser, userSettings, updateProfile, setAvatarPreview, updateUser, updateSettings } = useApp()
  const [name, setName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)
  const [bio, setBio] = useState(currentUser.bio)
  const [language, setLanguage] = useState(userSettings.language)
  const [currency, setCurrency] = useState(userSettings.currency)
  const [timezone, setTimezone] = useState(userSettings.timezone)
  const [dateFormat, setDateFormat] = useState(userSettings.dateFormat)
  const [saveProfileSuccess, setSaveProfileSuccess] = useState(false)
  const [saveProfileError, setSaveProfileError] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState("")
  const [uploadSuccess, setUploadSuccess] = useState(false)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Ukuran file maksimal 5MB")
      input.value = ""
      return
    }

    setIsUploading(true)
    setUploadError("")
    setUploadSuccess(false)

    const objectUrl = URL.createObjectURL(file)
    try {
      const webpBlob = await new Promise<Blob>((resolve, reject) => {
        const img = new Image()
        img.src = objectUrl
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
          reject(new Error("Gagal membaca file gambar. Pastikan file tersimpan secara lokal di perangkat."))
        }
      })

      const formData = new FormData()
      formData.append("file", webpBlob, `${currentUser.username}_avatar.webp`)

      const token = typeof window !== "undefined" ? localStorage.getItem("nexai_access_token") : ""
      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      })

      const resData = await response.json()
      if (response.ok && resData.success && resData.data?.avatar) {
        // Backend already saved canonical private storage path to DB.
        // Update client preview directly so PUT /api/me does NOT overwrite the DB path with a temporary signed URL.
        setAvatarPreview(resData.data.avatar)
        setUploadSuccess(true)
        setTimeout(() => setUploadSuccess(false), 3000)
      } else {
        const errMsg =
          typeof resData.error === "string"
            ? resData.error
            : resData.error?.message || resData.message || "Gagal mengunggah foto profil"
        setUploadError(errMsg)
      }
    } catch (err: any) {
      setUploadError(err?.message || "Gagal memproses foto profil")
    } finally {
      URL.revokeObjectURL(objectUrl)
      input.value = ""
      setIsUploading(false)
    }
  }

  useEffect(() => {
    setName(currentUser.name)
    setUsername(currentUser.username)
    setBio(currentUser.bio)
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
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 sm:p-6 shadow-[var(--shadow-card)]">
      <h3 className="text-[14px] font-semibold text-[var(--text-primary)] mb-4">Informasi Profil</h3>

      <form onSubmit={handleSaveProfile} className="space-y-5">
        {/* Avatar Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-[var(--surface-secondary)] border border-[var(--border)] rounded-[12px]">
          <div className="w-16 h-16 rounded-full bg-[var(--accent)] flex items-center justify-center font-semibold text-lg text-[var(--primary-foreground)] border border-[var(--border)] overflow-hidden shrink-0 relative group">
            {currentUser.avatar && (currentUser.avatar.startsWith("/") || currentUser.avatar.startsWith("http")) ? (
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
            <h4 className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5 justify-center sm:justify-start">
              <Camera className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
              Foto Profil
            </h4>
            <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
              Pilih foto baru. Otomatis dikonversi ke WebP untuk menghemat penyimpanan. Max 5MB.
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-1">
              <label
                className={`nx-button-primary min-h-[34px] text-[12px] px-3.5 select-none ${
                  isUploading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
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
                <span className="text-[12px] font-medium text-[var(--danger)]">{uploadError}</span>
              )}
              {uploadSuccess && (
                <span className="text-[12px] font-medium text-[var(--success)] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> Foto profil diperbarui
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Nama Lengkap</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="nx-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="nx-input"
            />
          </div>
          <div className="space-y-1.5 hidden">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Paket Akun (Plan)</label>
            <input
              type="text"
              value={`${currentUser.plan} Plan`}
              disabled
              className="nx-input opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Bio Singkat</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="nx-textarea resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Bahasa</label>
            <input
              type="text"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="nx-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Currency</label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="nx-input"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="nx-select"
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
            <label className="text-[12px] font-medium text-[var(--text-secondary)] block">Format Tanggal</label>
            <select
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
              className="nx-select"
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

        <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
          {saveProfileError && (
            <span className="text-[12px] font-medium text-[var(--danger)] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" strokeWidth={1.75} /> {saveProfileError}
            </span>
          )}
          {saveProfileSuccess && (
            <span className="text-[12px] font-medium text-[var(--success)] flex items-center gap-1.5">
              <Check className="w-4 h-4" strokeWidth={1.75} /> Profil berhasil diperbarui!
            </span>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="ml-auto nx-button-primary min-h-[40px] px-5"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  )
}
