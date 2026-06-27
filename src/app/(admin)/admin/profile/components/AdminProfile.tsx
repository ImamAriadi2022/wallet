"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import ProfileInfoCard from "./ProfileInfoCard"
import ProfileAccountSettings from "./ProfileAccountSettings"
import ProfileChangePassword from "./ProfileChangePassword"
import ProfileSecurityOverview from "./ProfileSecurityOverview"
import ProfileLogoutSection from "./ProfileLogoutSection"

export default function AdminProfile() {
  const { currentUser, loginHistory, logout } = useApp()

  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [displayName, setDisplayName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)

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

  const getPasswordStrength = (pw: string) => {
    if (pw.length < 6) return { label: "Lemah", color: "text-red-400", bg: "bg-red-500/10", width: "25%" }
    if (pw.length < 10) return { label: "Sedang", color: "text-amber-400", bg: "bg-amber-500/10", width: "55%" }
    if (pw.length < 14) return { label: "Kuat", color: "text-emerald-400", bg: "bg-emerald-500/10", width: "80%" }
    return { label: "Sangat Kuat", color: "text-emerald-300", bg: "bg-emerald-400/10", width: "100%" }
  }

  const handleSaveDisplayName = () => {
    alert("Nama display berhasil diperbarui! (Mock)")
  }

  const handleVerifyEmail = () => {
    if (!newEmail || !confirmEmail) return
    if (newEmail !== confirmEmail) {
      alert("Email baru dan konfirmasi email tidak cocok.")
      return
    }
    setEmailVerified(true)
    alert("Email berhasil diverifikasi! (Mock verification — belum ada email provider)")
  }

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) return
    if (newPassword.length < 6) {
      alert("Password minimal 6 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      alert("Password baru dan konfirmasi tidak cocok.")
      return
    }
    setPasswordChanged(true)
    alert("Password berhasil diubah! (Mock)")
  }

  const handleLogout = () => {
    setShowLogoutModal(false)
    logout()
  }

  const lastLogin = loginHistory.length > 0
    ? loginHistory[loginHistory.length - 1]
    : { timestamp: new Date().toISOString(), device: "Chrome pada Windows", location: "Jakarta, Indonesia" }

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
        handleVerifyEmail={handleVerifyEmail}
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
        />
      </ProfileAccountSettings>

      <ProfileSecurityOverview lastLogin={lastLogin} />

      <ProfileLogoutSection
        showLogoutModal={showLogoutModal}
        setShowLogoutModal={setShowLogoutModal}
        handleLogout={handleLogout}
      />
    </div>
  )
}
