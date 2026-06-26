"use client"
import AuthForm from "@/components/AuthForm"

export default function LoginPage() {
  return <AuthForm redirectTo="/workspace" logo="/assets/logonexai.webp" logoAlt="Nexai" title="NEXAI OS" subtitle="Personal Intelligent Operating System" />
}
