import type {
  LandingHero,
  LandingFeature,
  LandingPhilosophy,
  LandingDeveloper,
  LandingDownload,
  DownloadFAQ,
  LandingContact,
  LandingFAQ,
  LandingSEO,
  LandingTestimonialHighlight,
  LandingContent,
  DeveloperSocialLinks,
} from "@/types"

export const initialLandingHero: LandingHero = {
  headline: "NEXAI — Personal Operating System untuk Mengelola Hidup, Keuangan, dan Produktivitas Anda.",
  subheadline:
    "Satukan keuangan, tugas, proyek, tujuan, dan perjalanan Anda dalam satu platform. Local-first, AI-powered, dan privasi terjamin.",
  ctaPrimary: "Install NEXAI",
  ctaSecondary: "Lihat Fitur",
}

export const initialLandingFeatures: LandingFeature[] = [
  {
    id: "f1",
    category: "Productivity",
    title: "Tasks & Projects",
    description:
      "Kelola tugas dan proyek dengan sistem kanban, prioritas, dan tracking progress. Dari backlog hingga selesai, semuanya terorganisir.",
    imageUrl: "/screenshots/tasks.png",
    benefits: ["Prioritas HIGH/MEDIUM/LOW", "Status Backlog → Done", "Integrasi dengan Goals"],
  },
  {
    id: "f2",
    category: "Productivity",
    title: "Goals",
    description:
      "Tetapkan target keuangan, karir, pendidikan, atau hidup. Lacak progres dengan milestone dan visualisasi pencapaian.",
    imageUrl: "/screenshots/goals.png",
    benefits: ["Target nominal & persentase", "Milestone tracker", "Kategori FINANCIAL, CAREER, EDUCATION, PROJECT, LIFE"],
  },
  {
    id: "f3",
    category: "Productivity",
    title: "Workspace",
    description:
      "Dashboard pusat yang menampilkan seluruh aspek hidup Anda dalam satu layar: tugas, keuangan, perjalanan, dan goals.",
    imageUrl: "/screenshots/workspace.png",
    benefits: ["Ringkasan real-time", "Akses cepat ke semua modul", "Widget personalisasi"],
  },
  {
    id: "f4",
    category: "Finance",
    title: "Finance Management",
    description:
      "Catat pemasukan, pengeluaran, dan transfer antar akun. Pantau kekayaan bersih, anggaran perjalanan, dan wishlist.",
    imageUrl: "/screenshots/finance.png",
    benefits: ["Multi-akun (cash, digital, crypto, saham)", "Tracking pemasukan & pengeluaran", "Wishlist dengan harga pasar"],
  },
  {
    id: "f5",
    category: "Finance",
    title: "Travel Budget",
    description:
      "Rencanakan perjalanan dengan anggaran detail. Pantau pengeluaran transportasi, akomodasi, makanan, dan lainnya.",
    imageUrl: "/screenshots/travel.png",
    benefits: ["Budget breakdown per kategori", "Checklist perjalanan", "Research harga vendor"],
  },
  {
    id: "f6",
    category: "Finance",
    title: "Savings & Investments",
    description:
      "Pantau portofolio crypto, saham US, dan emas. Lihat perubahan harga real-time dan hitung keuntungan.",
    imageUrl: "/screenshots/investasi.png",
    benefits: ["Crypto & US Stock tracking", "Harga emas real-time", "Perhitungan unrealized P&L"],
  },
  {
    id: "f7",
    category: "Collaboration",
    title: "Teams",
    description:
      "Bekerja sama dengan tim dalam proyek dan tugas bersama. Setiap anggota memiliki peran dan akses yang jelas.",
    imageUrl: "/screenshots/teams.png",
    benefits: ["Role-based access", "Project kolaboratif", "Task assignment"],
  },
  {
    id: "f8",
    category: "Collaboration",
    title: "Public Sharing",
    description:
      "Bagikan goals dan perjalanan Anda ke publik. Pantau berapa banyak yang melihat dan mendapatkan dukungan.",
    imageUrl: "/screenshots/sharing.png",
    benefits: ["Share goal & trip ke publik", "Tracking views", "Kontrol visibilitas"],
  },
  {
    id: "f9",
    category: "Privacy",
    title: "Local First",
    description:
      "Semua data disimpan di perangkat Anda. Aplikasi tetap berjalan walaupun offline. Anda pemilik penuh data Anda.",
    imageUrl: "/screenshots/privacy.png",
    benefits: ["100% offline mode", "Data di perangkat Anda", "Tidak ada server pihak ketiga"],
  },
  {
    id: "f10",
    category: "Privacy",
    title: "Trust Center",
    description:
      "Transparansi penuh: admin tidak bisa membaca data Anda, AI hanya berjalan dengan izin Anda, dan enkripsi end-to-end.",
    imageUrl: "/screenshots/trust.png",
    benefits: ["End-to-end encryption", "AI consent control", "Full data transparency"],
  },
  {
    id: "f11",
    category: "AI Assistance",
    title: "AI Task Breakdown",
    description:
      "AI membantu memecah tugas kompleks menjadi langkah-langkah kecil. Cukup deskripsikan apa yang perlu dilakukan.",
    imageUrl: "/screenshots/ai-tasks.png",
    benefits: ["Breakdown otomatis", "Prioritas tugas", "Estimasi waktu"],
  },
  {
    id: "f12",
    category: "AI Assistance",
    title: "AI Goal Roadmap",
    description:
      "Dapatkan roadmap langkah demi langkah untuk mencapai target Anda. AI menganalisis dan menyusun rencana aksi.",
    imageUrl: "/screenshots/ai-goals.png",
    benefits: ["Roadmap personal", "Analisis finansial", "Penjadwalan otomatis"],
  },
  {
    id: "f13",
    category: "AI Assistance",
    title: "AI Travel Planner",
    description:
      "Rencanakan perjalanan dengan bantuan AI. Dapatkan rekomendasi destinasi, anggaran, dan itinerary.",
    imageUrl: "/screenshots/ai-travel.png",
    benefits: ["Rekomendasi personal", "Optimasi anggaran", "Itinerary otomatis"],
  },
  {
    id: "f14",
    category: "AI Assistance",
    title: "Financial Insights",
    description:
      "AI menganalisis pola pengeluaran dan pemasukan Anda. Dapatkan wawasan untuk mengelola keuangan lebih baik.",
    imageUrl: "/screenshots/ai-finance.png",
    benefits: ["Analisis pengeluaran", "Deteksi anomali", "Rekomendasi penghematan"],
  },
]

export const initialLandingPhilosophies: LandingPhilosophy[] = [
  {
    id: "p1",
    title: "Personal Operating System",
    description:
      "NEXAI bukan sekadar aplikasi. Ini adalah sistem operasi personal yang menyatukan seluruh aspek hidup Anda — keuangan, produktivitas, perjalanan, dan tujuan — dalam satu ekosistem yang terpadu.",
    icon: "Cpu",
    order: 1,
  },
  {
    id: "p2",
    title: "Data Ownership",
    description:
      "Data Anda adalah milik Anda, bukan milik kami. NEXAI dirancang dengan arsitektur local-first yang berarti semua data Anda disimpan di perangkat Anda sendiri. Tidak ada server yang menyimpan data pribadi Anda.",
    icon: "Shield",
    order: 2,
  },
  {
    id: "p3",
    title: "Privacy First",
    description:
      "Privasi bukan fitur tambahan — ini adalah fondasi. Admin NEXAI tidak dapat membaca data Anda. Tidak ada pihak ketiga yang memiliki akses ke informasi pribadi Anda. Enkripsi end-to-end melindungi setiap data.",
    icon: "Lock",
    order: 3,
  },
  {
    id: "p4",
    title: "AI Consent",
    description:
      "AI hanya bekerja jika Anda mengizinkannya. Anda memiliki kendali penuh atas data apa yang boleh dianalisis oleh AI. Setiap akses AI tercatat dan transparan. Tidak ada analisis tanpa persetujuan Anda.",
    icon: "Brain",
    order: 4,
  },
  {
    id: "p5",
    title: "Local First",
    description:
      "NEXAI dirancang untuk bekerja tanpa internet. Semua fitur utama dapat diakses secara offline. Data Anda tetap aman di perangkat Anda, dan sinkronisasi terjadi secara mulus saat online.",
    icon: "Wifi",
    order: 5,
  },
]

const initialDeveloperSocialLinks: DeveloperSocialLinks = {
  github: "https://github.com/imamariadi",
  linkedin: "https://linkedin.com/in/imamariadi",
  instagram: "https://instagram.com/imamariadi",
  twitter: "https://x.com/imamariadi",
  website: "https://imamariadi.com",
  youtube: "https://youtube.com/@imamariadi",
}

export const initialLandingDeveloper: LandingDeveloper = {
  name: "Imam Ariadi",
  photo: "/developer.jpg",
  bio: "Full-stack developer yang percaya bahwa teknologi harus memberdayakan individu, bukan mengontrol mereka.",
  vision:
    "Membangun ekosistem digital yang menghormati privasi, memberikan kendali penuh kepada pengguna, dan membantu setiap orang mencapai potensi terbaik mereka — tanpa mengorbankan data atau kebebasan.",
  story:
    "NEXAI lahir dari frustrasi pribadi. Saya lelah menggunakan puluhan aplikasi berbeda untuk mengelola keuangan, tugas, proyek, dan tujuan hidup. Setiap aplikasi ingin mengambil data saya, menjualnya, atau mengunci saya dalam ekosistem mereka.\n\nSaya mulai membangun NEXAI pada awal 2026 sebagai proyek pribadi. Awalnya hanya spreadsheet sederhana untuk melacak pengeluaran. Perlahan berkembang menjadi sistem yang mengelola hampir seluruh aspek kehidupan.\n\nPrinsip yang saya pegang: data milik pengguna, privasi adalah hak asasi, dan AI harus menjadi asisten yang patuh — bukan tuan yang mengintai.\n\nNEXAI adalah bukti bahwa aplikasi yang menghormati pengguna bisa powerful. Tanpa mengorbankan privasi. Tanpa menjual data. Tanpa pengintaian.",
  roadmap:
    "Jangka pendek: Integrasi Dexie.js untuk persistensi IndexedDB, standardisasi error handling, Docker deployment, PWA audit.\n\nJangka menengah: Sistem enkripsi end-to-end untuk shared content, AI agents yang lebih otonom, integrasi kalender.\n\nJangka panjang: Ekosistem plugin, integrasi API publik, dan mungkin — suatu hari — terjemahan ke aplikasi native untuk iOS dan Android.",
  socialLinks: initialDeveloperSocialLinks,
}

const initialDownloadFAQs: DownloadFAQ[] = [
  { id: "df1", question: "Apakah NEXAI aplikasi asli?", answer: "Ya. NEXAI adalah Progressive Web App (PWA) yang dapat diinstal di perangkat Anda. Setelah diinstal, NEXAI berfungsi seperti aplikasi native dengan icon di home screen, notifikasi, dan mode offline.", order: 1 },
  { id: "df2", question: "Apakah perlu Play Store?", answer: "Tidak. NEXAI adalah PWA, jadi tidak perlu Play Store atau App Store. Cukup buka website di browser dan ikuti panduan instalasi.", order: 2 },
  { id: "df3", question: "Apakah perlu App Store?", answer: "Tidak. NEXAI adalah PWA, jadi tidak perlu App Store. Di iPhone atau iPad, gunakan Safari dan pilih 'Add to Home Screen'.", order: 3 },
  { id: "df4", question: "Apakah data saya aman?", answer: "Ya. NEXAI menggunakan arsitektur local-first. Semua data Anda disimpan di perangkat Anda sendiri. Admin tidak dapat membaca data pribadi Anda.", order: 4 },
  { id: "df5", question: "Bisakah digunakan offline?", answer: "Ya. NEXAI dirancang untuk bekerja secara offline. Semua fitur utama dapat diakses tanpa koneksi internet.", order: 5 },
  { id: "df6", question: "Apakah gratis?", answer: "NEXAI memiliki tingkatan Free, Pro, dan AI Premium. Versi Free sudah mencakup fitur dasar yang lengkap.", order: 6 },
]

export const initialLandingDownload: LandingDownload = {
  androidGuide:
    "NEXAI adalah Progressive Web App (PWA). Di Android, buka website menggunakan Chrome, tap ikon menu (3 titik), pilih 'Install app' atau 'Add to Home screen'. NEXAI akan muncul sebagai aplikasi mandiri.",
  iosGuide:
    "Di iPhone atau iPad, buka website menggunakan Safari. Tap ikon Share (kotak dengan panah atas), gulir ke bawah, dan pilih 'Add to Home Screen'. NEXAI akan terinstal sebagai aplikasi web.",
  windowsGuide:
    "Di Windows, buka website menggunakan Chrome atau Edge. Klik ikon install di address bar (kanan), atau buka menu → Cast, save, and share → Install page as app. NEXAI akan terinstal sebagai aplikasi desktop.",
  macGuide:
    "Di macOS, buka website menggunakan Safari. Klik ikon Share di toolbar, pilih 'Add to Dock'. Atau gunakan Chrome/Edge dan instal sebagai aplikasi melalui menu install di address bar.",
  linuxGuide:
    "Di Linux, gunakan Chrome atau Chromium. Buka website dan klik ikon install di address bar, atau buka menu → More tools → Create shortcut. Pastikan 'Open as window' dicentang.",
  headline: "Install NEXAI di Perangkat Anda",
  subheadline: "NEXAI adalah PWA — tidak perlu App Store atau Play Store. Cukup ikuti panduan untuk perangkat Anda.",
  ctaText: "Install Sekarang",
  trustMessage: "Semua data tetap tersimpan di perangkat Anda. Admin tidak dapat membaca data pribadi. AI hanya dapat mengakses data jika Anda mengizinkannya.",
  faqs: initialDownloadFAQs,
}

export const initialLandingContact: LandingContact = {
  email: "imamariadi77@gmail.com",
  github: "https://github.com/imamariadi",
  linkedin: "https://linkedin.com/in/imamariadi",
  instagram: "https://instagram.com/imamariadi",
  whatsapp: "https://wa.me/6281234567890",
  businessEmail: "imamariadi77@gmail.com",
}

export const initialLandingFAQs: LandingFAQ[] = [
  {
    id: "q1",
    question: "Apa itu NEXAI?",
    answer:
      "NEXAI adalah Personal Operating System — aplikasi all-in-one yang membantu Anda mengelola keuangan, tugas, proyek, tujuan, perjalanan, dan tim dalam satu platform. Data Anda aman di perangkat Anda sendiri dengan arsitektur local-first.",
    order: 1,
  },
  {
    id: "q2",
    question: "Apakah data saya aman?",
    answer:
      "Ya. NEXAI menggunakan arsitektur local-first yang berarti semua data Anda disimpan di perangkat Anda sendiri, bukan di server kami. Admin tidak dapat membaca data Anda. AI hanya berfungsi dengan izin Anda. Kami percaya privasi adalah hak fundamental.",
    order: 2,
  },
  {
    id: "q3",
    question: "Apakah NEXAI gratis?",
    answer:
      "NEXAI memiliki tingkatan Free, Pro, dan AI Premium. Versi Free sudah mencakup fitur dasar yang lengkap. Pengguna Pro mendapatkan kuota AI lebih besar, dan AI Premium membuka semua kemampuan AI tanpa batas.",
    order: 3,
  },
  {
    id: "q4",
    question: "Apakah saya perlu koneksi internet?",
    answer:
      "Tidak. NEXAI dirancang untuk bekerja secara offline. Semua fitur utama — mencatat transaksi, mengelola tugas, membuat goals — dapat dilakukan tanpa koneksi internet. Data akan tetap aman di perangkat Anda.",
    order: 4,
  },
  {
    id: "q5",
    question: "Bagaimana cara menginstal NEXAI?",
    answer:
      "NEXAI adalah Progressive Web App (PWA). Anda tidak perlu mengunduh dari App Store atau Play Store. Cukup buka website di browser Anda dan ikuti panduan instalasi yang sesuai dengan perangkat Anda. Kunjungi halaman Download untuk panduan lengkap.",
    order: 5,
  },
  {
    id: "q6",
    question: "Apakah NEXAI memiliki aplikasi mobile?",
    answer:
      "Saat ini NEXAI berjalan sebagai PWA yang dapat diinstal di perangkat Android, iOS, Windows, macOS, dan Linux. Pengalaman PWA sangat mirip dengan aplikasi native. Rencana masa depan termasuk aplikasi native untuk iOS dan Android.",
    order: 6,
  },
]

export const initialLandingSEO: LandingSEO = {
  title: "NEXAI — Personal Operating System untuk Hidup, Keuangan & Produktivitas",
  description:
    "NEXAI adalah Personal Operating System yang menyatukan keuangan, tugas, proyek, tujuan, dan perjalanan dalam satu platform. Local-first, AI-powered, privasi terjamin.",
  keywords: [
    "NEXAI",
    "personal operating system",
    "manajemen keuangan",
    "productivity app",
    "task management",
    "goal tracking",
    "travel planner",
    "local first",
    "privacy first",
    "PWA",
  ],
}

export const initialLandingTestimonialHighlights: LandingTestimonialHighlight[] = [
  {
    id: "th1",
    quote: "NEXAI mengubah cara saya mengelola keuangan. Semua akun terpusat, tracking pengeluaran jadi mudah. Yang paling saya suka, data saya aman di perangkat saya.",
    name: "Ahmad Rizki",
    role: "Freelance Developer",
    avatar: "",
    rating: 5,
  },
  {
    id: "th2",
    quote: "Goals tracker + AI roadmap benar-benar membantu saya mencapai target finansial. Saya sudah bisa membeli laptop impian berkat sistem milestone NEXAI.",
    name: "Siti Nurhaliza",
    role: "Mahasiswa",
    avatar: "",
    rating: 5,
  },
  {
    id: "th3",
    quote: "Travel planner NEXAI luar biasa. Dari budget hingga checklist, semuanya terorganisir. Saya tidak perlu aplikasi terpisah lagi untuk rencana perjalanan.",
    name: "Budi Santoso",
    role: "Travel Enthusiast",
    avatar: "",
    rating: 5,
  },
]

export const initialLandingContent: LandingContent = {
  hero: initialLandingHero,
  features: initialLandingFeatures,
  philosophies: initialLandingPhilosophies,
  developer: initialLandingDeveloper,
  download: initialLandingDownload,
  contact: initialLandingContact,
  faqs: initialLandingFAQs,
  seo: initialLandingSEO,
  testimonialHighlights: initialLandingTestimonialHighlights,
}
