"use client"

import React, { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { apiClient } from "@/lib/api-client"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import ProfileInfoCard from "./ProfileInfoCard"
import ProfileAccountSettings from "./ProfileAccountSettings"
import ProfileChangePassword from "./ProfileChangePassword"
import ProfileSecurityOverview from "./ProfileSecurityOverview"
import ProfileLogoutSection from "./ProfileLogoutSection"

export default function AdminProfile() {
  const { currentUser, loginHistory, logout, updateProfile, updateUser, changePassword } = useApp()

  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [displayName, setDisplayName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)
  const [saving, setSaving] = useState<string | null>(null)

  const [showChangeEmail, setShowChangeEmail] = useState(false)
  const [currentEmail, setCurrentEmail] = useState(currentUser.email)
  const [newEmail, setNewEmail] = useState("")
  const [confirmEmail, setConfirmEmail] = useState("")
  const [emailVerified, setEmailVerified] = useState(false)

  const [showChangePassword, setShowChangePassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordChanged, setPasswordChanged] = useState(false)

  const [securityData, setSecurityData] = useState<{
    sessions: { id: string; deviceName: string; ipAddress: string; createdAt: string; isCurrent: boolean }[]
    recentActivity: { text: string }[]
    passwordChangedAt: string | null
  }>({ sessions: [], recentActivity: [], passwordChangedAt: null })

  useEffect(() => {
    const fetchSecurity = async () => {
      const res = await apiClient.get<{
        sessions: { id: string; deviceName: string; ipAddress: string; createdAt: string; isCurrent: boolean }[]
        lastLogin: { timestamp: string; device: string; location: string } | null
        recentActivity: { text: string }[]
        passwordChangedAt: string | null
      }>('/api/auth/security')
      if (res.success && res.data) {
        setSecurityData({
          sessions: res.data.sessions || [],
          recentActivity: res.data.recentActivity || [],
          passwordChangedAt: res.data.passwordChangedAt || null,
        })
        if (res.data.lastLogin) {
          setSecurityLastLogin(res.data.lastLogin)
        }
      }
    }
    fetchSecurity()
  }, [])

  const getPasswordStrength = (pw: string) => {
    if (pw.length < 6) return { label: "Lemah", color: "text-red-400", bg: "bg-red-500/10", width: "25%" }
    if (pw.length < 10) return { label: "Sedang", color: "text-amber-400", bg: "bg-amber-500/10", width: "55%" }
    if (pw.length < 14) return { label: "Kuat", color: "text-emerald-400", bg: "bg-emerald-500/10", width: "80%" }
    return { label: "Sangat Kuat", color: "text-emerald-300", bg: "bg-emerald-400/10", width: "100%" }
  }

  const handleSaveDisplayName = async () => {
    setSaving("displayName")
    const res = await updateProfile({ name: displayName })
    setSaving(null)
    if (res.success) {
      alert("Nama display berhasil diperbarui!")
    } else {
      alert(res.error || "Gagal memperbarui nama display.")
    }
  }

  const handleSaveUsername = async () => {
    setSaving("username")
    const res = await updateUser({ username })
    setSaving(null)
    if (res.success) {
      alert("Username berhasil diperbarui!")
    } else {
      alert(res.error || "Gagal memperbarui username.")
    }
  }

  const handleVerifyEmail = async () => {
    if (!newEmail || !confirmEmail) return
    if (newEmail !== confirmEmail) {
      alert("Email baru dan konfirmasi email tidak cocok.")
      return
    }
    setSaving("email")
    const res = await updateUser({ email: newEmail })
    setSaving(null)
    if (res.success) {
      setEmailVerified(true)
      setCurrentEmail(newEmail)
      alert("Email berhasil diperbarui!")
    } else {
      alert(res.error || "Gagal memperbarui email.")
    }
  }

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) return
    if (newPassword.length < 6) {
      alert("Password minimal 6 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      alert("Password baru dan konfirmasi tidak cocok.")
      return
    }
    setSaving("password")
    const res = await changePassword(currentPassword, newPassword)
    setSaving(null)
    if (res.success) {
      setPasswordChanged(true)
      alert("Password berhasil diubah!")
    } else {
      alert(res.error || "Gagal mengubah password.")
    }
  }

  const handleLogout = () => {
    setShowLogoutModal(false)
    logout()
  }

  const [securityLastLogin, setSecurityLastLogin] = useState<{ timestamp: string; device: string; location: string }>({
    timestamp: new Date().toISOString(),
    device: "Chrome pada Windows",
    location: "Jakarta, Indonesia",
  })

  const lastLogin = loginHistory.length > 0
    ? { timestamp: loginHistory[loginHistory.length - 1].timestamp, device: loginHistory[loginHistory.length - 1].device, location: loginHistory[loginHistory.length - 1].location }
    : securityLastLogin

  return (
    <div className={cn("space-y-6")}>
      <div>
        <h2 className={cn("text-xl font-black uppercase tracking-wider", colors.text.inverse)}>Admin Profile</h2>
        <p className={cn("text-xs mt-1", colors.text.muted)}>Informasi akun administrator dan pengaturan keamanan.</p>
      </div>

      <ProfileInfoCard
        currentUser={currentUser}
        showSettings={showSettings}
        setShowSettings={setShowSettings}
      />

      <ProfileAccountSettings
        showSettings={showSettings}
        displayName={displayName}
        setDisplayName={setDisplayName}
        username={username}
        setUsername={setUsername}
        showChangeEmail={showChangeEmail}
        setShowChangeEmail={setShowChangeEmail}
        currentEmail={currentEmail}
        setCurrentEmail={setCurrentEmail}
        newEmail={newEmail}
        setNewEmail={setNewEmail}
        confirmEmail={confirmEmail}
        setConfirmEmail={setConfirmEmail}
        emailVerified={emailVerified}
        handleSaveDisplayName={handleSaveDisplayName}
        handleSaveUsername={handleSaveUsername}
        handleVerifyEmail={handleVerifyEmail}
        saving={saving}
      >
        <ProfileChangePassword
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          passwordChanged={passwordChanged}
          handleChangePassword={handleChangePassword}
          getPasswordStrength={getPasswordStrength}
          saving={saving}
        />
      </ProfileAccountSettings>

      <ProfileSecurityOverview
        lastLogin={lastLogin}
        sessions={securityData.sessions}
        recentActivity={securityData.recentActivity}
        passwordChangedAt={securityData.passwordChangedAt}
      />

      <ProfileLogoutSection
        showLogoutModal={showLogoutModal}
        setShowLogoutModal={setShowLogoutModal}
        handleLogout={handleLogout}
      />
    </div>
  )
}
