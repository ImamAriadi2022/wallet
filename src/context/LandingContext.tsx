"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react"
import { apiClient } from "@/lib/api-client"
import type { LandingContent } from "@/types"

const defaultLandingContent: LandingContent = {
  hero: {
    headline: "NEXAI — Personal Operating System",
    subheadline: "Satukan keuangan, tugas, proyek, tujuan, dan perjalanan Anda dalam satu platform.",
    ctaPrimary: "Install NEXAI",
    ctaSecondary: "Lihat Fitur",
  },
  features: [
    { id: "f1", category: "Productivity", title: "Tasks & Projects", description: "Kelola tugas dan proyek dengan sistem kanban.", imageUrl: "/screenshots/tasks.png", benefits: ["Prioritas HIGH/MEDIUM/LOW", "Status Backlog → Done", "Integrasi dengan Goals"] },
    { id: "f2", category: "Finance", title: "Finance Management", description: "Catat pemasukan, pengeluaran, dan transfer antar akun.", imageUrl: "/screenshots/finance.png", benefits: ["Multi-akun", "Tracking pemasukan & pengeluaran", "Wishlist dengan harga pasar"] },
    { id: "f3", category: "Productivity", title: "Goals", description: "Tetapkan target dan lacak progres dengan milestone.", imageUrl: "/screenshots/goals.png", benefits: ["Target nominal & persentase", "Milestone tracker", "Kategori lengkap"] },
    { id: "f4", category: "Productivity", title: "Workspace", description: "Dashboard pusat seluruh aspek hidup dalam satu layar.", imageUrl: "/screenshots/workspace.png", benefits: ["Ringkasan real-time", "Akses cepat", "Widget personalisasi"] },
    { id: "f5", category: "Finance", title: "Travel Budget", description: "Rencanakan perjalanan dengan anggaran detail.", imageUrl: "/screenshots/travel.png", benefits: ["Budget breakdown", "Checklist perjalanan", "Research harga vendor"] },
    { id: "f6", category: "Finance", title: "Savings & Investments", description: "Pantau portofolio crypto, saham US, dan emas.", imageUrl: "/screenshots/investasi.png", benefits: ["Crypto & US Stock tracking", "Harga real-time", "Perhitungan P&L"] },
    { id: "f7", category: "Collaboration", title: "Teams", description: "Bekerja sama dengan tim dalam proyek bersama.", imageUrl: "/screenshots/teams.png", benefits: ["Role-based access", "Project kolaboratif", "Task assignment"] },
    { id: "f8", category: "Collaboration", title: "Public Sharing", description: "Bagikan goals dan perjalanan Anda ke publik.", imageUrl: "/screenshots/sharing.png", benefits: ["Share goal & trip", "Tracking views", "Kontrol visibilitas"] },
    { id: "f9", category: "Privacy", title: "Local First", description: "Semua data disimpan di perangkat Anda.", imageUrl: "/screenshots/privacy.png", benefits: ["100% offline mode", "Data di perangkat Anda", "Tidak ada server pihak ketiga"] },
    { id: "f10", category: "Privacy", title: "Trust Center", description: "Transparansi penuh: privasi adalah hak Anda.", imageUrl: "/screenshots/trust.png", benefits: ["End-to-end encryption", "AI consent control", "Full data transparency"] },
    { id: "f11", category: "AI Assistance", title: "AI Task Breakdown", description: "AI membantu memecah tugas kompleks.", imageUrl: "/screenshots/ai-tasks.png", benefits: ["Breakdown otomatis", "Prioritas tugas", "Estimasi waktu"] },
    { id: "f12", category: "AI Assistance", title: "AI Goal Roadmap", description: "Dapatkan roadmap langkah demi langkah.", imageUrl: "/screenshots/ai-goals.png", benefits: ["Roadmap personal", "Analisis finansial", "Penjadwalan otomatis"] },
    { id: "f13", category: "AI Assistance", title: "AI Travel Planner", description: "Rencanakan perjalanan dengan bantuan AI.", imageUrl: "/screenshots/ai-travel.png", benefits: ["Rekomendasi personal", "Optimasi anggaran", "Itinerary otomatis"] },
    { id: "f14", category: "AI Assistance", title: "Financial Insights", description: "AI menganalisis pola pengeluaran Anda.", imageUrl: "/screenshots/ai-finance.png", benefits: ["Analisis pengeluaran", "Deteksi anomali", "Rekomendasi penghematan"] },
  ],
  philosophies: [
    { id: "p1", title: "Personal Operating System", description: "NEXAI menyatukan seluruh aspek hidup Anda dalam satu ekosistem.", icon: "Cpu", order: 1 },
    { id: "p2", title: "Data Ownership", description: "Data Anda adalah milik Anda, bukan milik kami.", icon: "Shield", order: 2 },
    { id: "p3", title: "Privacy First", description: "Privasi bukan fitur tambahan — ini adalah fondasi.", icon: "Lock", order: 3 },
    { id: "p4", title: "AI Consent", description: "AI hanya bekerja jika Anda mengizinkannya.", icon: "Brain", order: 4 },
    { id: "p5", title: "Local First", description: "NEXAI dirancang untuk bekerja tanpa internet.", icon: "Wifi", order: 5 },
  ],
  developer: {
    name: "Imam Ariadi",
    photo: "/developer.jpg",
    bio: "Full-stack developer.",
    vision: "Membangun ekosistem digital yang menghormati privasi.",
    story: "NEXAI lahir dari frustrasi pribadi menggunakan puluhan aplikasi berbeda.",
    roadmap: "Jangka pendek: PWA audit. Jangka menengah: Enkripsi end-to-end. Jangka panjang: Ekosistem plugin.",
    socialLinks: { github: "https://github.com/imamariadi", linkedin: "https://linkedin.com/in/imamariadi", instagram: "https://instagram.com/imamariadi", twitter: "https://x.com/imamariadi", website: "https://imamariadi.com", youtube: "https://youtube.com/@imamariadi" },
  },
  download: {
    androidGuide: "Buka website menggunakan Chrome, tap ikon menu, pilih 'Install app'.",
    iosGuide: "Buka menggunakan Safari, tap Share, pilih 'Add to Home Screen'.",
    windowsGuide: "Buka menggunakan Chrome/Edge, klik ikon install di address bar.",
    macGuide: "Buka menggunakan Safari, klik Share, pilih 'Add to Dock'.",
    linuxGuide: "Gunakan Chrome, buka menu → More tools → Create shortcut.",
    headline: "Install NEXAI di Perangkat Anda",
    subheadline: "NEXAI adalah PWA — tidak perlu App Store atau Play Store.",
    ctaText: "Install Sekarang",
    trustMessage: "Semua data tetap tersimpan di perangkat Anda.",
    faqs: [
      { id: "df1", question: "Apakah NEXAI aplikasi asli?", answer: "Ya. NEXAI adalah PWA yang dapat diinstal.", order: 1 },
      { id: "df2", question: "Apakah perlu Play Store?", answer: "Tidak. Cukup buka website di browser.", order: 2 },
    ],
  },
  contact: { email: "imamariadi77@gmail.com", github: "https://github.com/imamariadi", linkedin: "https://linkedin.com/in/imamariadi", instagram: "https://instagram.com/imamariadi", whatsapp: "https://wa.me/6281234567890", businessEmail: "imamariadi77@gmail.com" },
  faqs: [
    { id: "q1", question: "Apa itu NEXAI?", answer: "NEXAI adalah Personal Operating System all-in-one.", order: 1 },
    { id: "q2", question: "Apakah data saya aman?", answer: "Ya. Semua data disimpan di perangkat Anda.", order: 2 },
    { id: "q3", question: "Apakah NEXAI gratis?", answer: "NEXAI memiliki tingkatan Free, Pro, dan AI Premium.", order: 3 },
    { id: "q4", question: "Apakah saya perlu koneksi internet?", answer: "Tidak. NEXAI bekerja secara offline.", order: 4 },
    { id: "q5", question: "Bagaimana cara menginstal NEXAI?", answer: "Cukup buka website di browser dan ikuti panduan instalasi.", order: 5 },
    { id: "q6", question: "Apakah NEXAI memiliki aplikasi mobile?", answer: "Saat ini NEXAI berjalan sebagai PWA.", order: 6 },
  ],
  seo: { title: "NEXAI — Personal Operating System", description: "NEXAI menyatukan keuangan, tugas, proyek, tujuan, dan perjalanan.", keywords: ["NEXAI", "personal operating system", "manajemen keuangan", "productivity app"] },
  testimonialHighlights: [
    { id: "th1", quote: "NEXAI mengubah cara saya mengelola keuangan.", name: "Ahmad Rizki", role: "Freelance Developer", avatar: "", rating: 5 },
    { id: "th2", quote: "Goals tracker + AI roadmap membantu saya mencapai target.", name: "Siti Nurhaliza", role: "Mahasiswa", avatar: "", rating: 5 },
    { id: "th3", quote: "Travel planner NEXAI luar biasa.", name: "Budi Santoso", role: "Travel Enthusiast", avatar: "", rating: 5 },
  ],
}

interface LandingContextType {
  landingContent: LandingContent
  saveLandingContent: () => Promise<{ success: boolean; error?: string }>
  isSaving: boolean
  updateLandingContent: (updates: Partial<LandingContent>) => void
  updateLandingHero: (hero: LandingContent["hero"]) => void
  updateLandingFeature: (featureId: string, updates: Partial<LandingContent["features"][0]>) => void
  addLandingFeature: (feature: LandingContent["features"][0]) => void
  deleteLandingFeature: (featureId: string) => void
  updateLandingPhilosophy: (philosophyId: string, updates: Partial<LandingContent["philosophies"][0]>) => void
  updateLandingDeveloper: (developer: LandingContent["developer"]) => void
  updateLandingDownload: (download: LandingContent["download"]) => void
  updateLandingContact: (contact: LandingContent["contact"]) => void
  updateLandingFAQ: (faqId: string, updates: Partial<LandingContent["faqs"][0]>) => void
  addLandingFAQ: (faq: LandingContent["faqs"][0]) => void
  deleteLandingFAQ: (faqId: string) => void
}

const LandingContext = createContext<LandingContextType | undefined>(undefined)

export function LandingProvider({ children }: { children: ReactNode }) {
  const [landingContent, setLandingContent] = useState<LandingContent>(defaultLandingContent)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const fetchContent = async () => {
      const res = await apiClient.get<LandingContent>('/api/cms/landing', { skipAuth: true })
      if (res.success && res.data) {
        console.log('[LandingContext] loaded content from API')
        setLandingContent(res.data)
      } else {
        console.log('[LandingContext] using default content:', res.success ? 'API returned null' : 'fetch failed', res.error)
      }
    }
    fetchContent()
  }, [])

  const contentRef = useRef(landingContent)
  contentRef.current = landingContent

  const saveLandingContent = useCallback(async () => {
    setIsSaving(true)
    const res = await apiClient.put<{ success: boolean }>('/api/cms/landing', contentRef.current)
    setIsSaving(false)
    if (res.success) return { success: true }
    console.error('[LandingContext] save failed:', res)
    const errObj = res.error as any
    const errMsg = errObj && typeof errObj === 'object' ? String(errObj.details || errObj.message || JSON.stringify(errObj)) : String(res.error || '')
    return { success: false, error: errMsg || 'Gagal menyimpan' }
  }, [])

  const updateLandingContent = useCallback((updates: Partial<LandingContent>) => {
    setLandingContent((prev) => ({ ...prev, ...updates }))
  }, [])

  const updateLandingHero = useCallback((hero: LandingContent["hero"]) => {
    setLandingContent((prev) => ({ ...prev, hero }))
  }, [])

  const updateLandingFeature = useCallback((featureId: string, updates: Partial<LandingContent["features"][0]>) => {
    setLandingContent((prev) => ({ ...prev, features: prev.features.map((f) => (f.id === featureId ? { ...f, ...updates } : f)) }))
  }, [])

  const addLandingFeature = useCallback((feature: LandingContent["features"][0]) => {
    setLandingContent((prev) => ({ ...prev, features: [...prev.features, feature] }))
  }, [])

  const deleteLandingFeature = useCallback((featureId: string) => {
    setLandingContent((prev) => ({ ...prev, features: prev.features.filter((f) => f.id !== featureId) }))
  }, [])

  const updateLandingPhilosophy = useCallback((philosophyId: string, updates: Partial<LandingContent["philosophies"][0]>) => {
    setLandingContent((prev) => ({ ...prev, philosophies: prev.philosophies.map((p) => (p.id === philosophyId ? { ...p, ...updates } : p)) }))
  }, [])

  const updateLandingDeveloper = useCallback((developer: LandingContent["developer"]) => {
    setLandingContent((prev) => ({ ...prev, developer }))
  }, [])

  const updateLandingDownload = useCallback((download: LandingContent["download"]) => {
    setLandingContent((prev) => ({ ...prev, download }))
  }, [])

  const updateLandingContact = useCallback((contact: LandingContent["contact"]) => {
    setLandingContent((prev) => ({ ...prev, contact }))
  }, [])

  const updateLandingFAQ = useCallback((faqId: string, updates: Partial<LandingContent["faqs"][0]>) => {
    setLandingContent((prev) => ({ ...prev, faqs: prev.faqs.map((q) => (q.id === faqId ? { ...q, ...updates } : q)) }))
  }, [])

  const addLandingFAQ = useCallback((faq: LandingContent["faqs"][0]) => {
    setLandingContent((prev) => ({ ...prev, faqs: [...prev.faqs, faq] }))
  }, [])

  const deleteLandingFAQ = useCallback((faqId: string) => {
    setLandingContent((prev) => ({ ...prev, faqs: prev.faqs.filter((q) => q.id !== faqId) }))
  }, [])

  return (
    <LandingContext.Provider
      value={{
        landingContent, saveLandingContent, isSaving,
        updateLandingContent, updateLandingHero,
        updateLandingFeature, addLandingFeature, deleteLandingFeature,
        updateLandingPhilosophy, updateLandingDeveloper, updateLandingDownload,
        updateLandingContact, updateLandingFAQ, addLandingFAQ, deleteLandingFAQ,
      }}
    >
      {children}
    </LandingContext.Provider>
  )
}

export function useLanding() {
  const ctx = useContext(LandingContext)
  if (!ctx) throw new Error("useLanding must be used within LandingProvider")
  return ctx
}
