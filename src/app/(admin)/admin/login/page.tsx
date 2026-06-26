"use client"
import AuthForm from "@/components/AuthForm"

export default function AdminLoginPage() {
  return <AuthForm redirectTo="/admin" logo="/assets/logoAdmin.png" logoAlt="Nexai Admin" title="NEXAI ADMIN" subtitle="Admin Console — Private & Secure" />
}
