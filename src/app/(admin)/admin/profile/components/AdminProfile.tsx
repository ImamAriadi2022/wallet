"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import ProfileInfoCard from "./ProfileInfoCard"
import ProfileAccountSettings from "./ProfileAccountSettings"
import ProfileChangePassword from "./ProfileChangePassword"
import ProfileSecurityOverview from "./ProfileSecurityOverview"
import ProfileLogoutSection from "./ProfileLogoutSection"

export default function AdminProfile() {
  const { currentUser, loginHistory, logout } = useApp()

  // Logout confirmation
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [displayName, setDisplayName] = useState(currentUser.name)
  const [username, setUsername] = useState(currentUser.username)

  // Change email
  const [showChangeEmail, setShowChangeEmail] = useState(false)
  const [currentEmail, setCurrentEmail] = useState(currentUser.email)
  const [newEmail, setNewEmail] = useState("")
  const [confirmEmail, setConfirmEmail] = useState("")
  const [emailVerified, setEmailVerified] = useState(false)

  // Change password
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-white uppercase tracking-wider">Admin Profile</h2>
        <p className="text-xs text-zinc-400 mt-1">Informasi akun administrator dan pengaturan keamanan.</p>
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
