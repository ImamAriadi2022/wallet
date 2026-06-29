"use client"

import React, { useEffect, useState } from "react"
import { useApp } from "@/context/AppContext"
import { Check, AlertCircle } from "lucide-react"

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
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Format Tanggal</label>
            <input
              type="text"
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium dark:text-white outline-none"
            />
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
