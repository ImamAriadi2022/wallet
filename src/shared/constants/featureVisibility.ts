/**
 * Centralized Feature Visibility Configuration
 *
 * Fokus saat ini: Manajemen Keuangan & Manajemen Aktivitas.
 * Ubah flag menjadi `true` untuk mengaktifkan kembali modul kapan saja
 * tanpa perlu mengubah kode UI atau migrasi database.
 */
export const FEATURE_VISIBILITY = {
  // Core (always visible)
  workspace: true,
  settings: true,
  profile: true,
  notifications: true,
  trust: false,

  // Manajemen Keuangan
  finance: true,
  kondangan: true,
  investasi: true,
  laporan: true,
  statistik: true,

  // Manajemen Aktivitas
  tasks: true,
  projects: true,
  kalender: true,
  activity: false,

  // Disembunyikan sementara (hidden + auto-redirect ke /workspace)
  travel: false,
  wishlist: false,
  goals: false,
  teams: false,
  campaigns: false,
  testimonials: false,
  billing: false,
  socialLegacy: false,
  dev: false,
} as const;

export const HIDDEN_ROUTE_PREFIXES: string[] = [
  !FEATURE_VISIBILITY.travel && "/travel",
  !FEATURE_VISIBILITY.wishlist && "/wishlist",
  !FEATURE_VISIBILITY.goals && "/goals",
  !FEATURE_VISIBILITY.teams && "/teams",
  !FEATURE_VISIBILITY.campaigns && "/campaigns",
  !FEATURE_VISIBILITY.testimonials && "/testimoni",
  !FEATURE_VISIBILITY.testimonials && "/testimonials",
  !FEATURE_VISIBILITY.billing && "/billing",
  !FEATURE_VISIBILITY.kondangan && "/kondangan",
  !FEATURE_VISIBILITY.investasi && "/investasi",
  !FEATURE_VISIBILITY.laporan && "/laporan",
  !FEATURE_VISIBILITY.statistik && "/statistik",
  !FEATURE_VISIBILITY.kalender && "/kalender",
  !FEATURE_VISIBILITY.socialLegacy && "/harga-pertemanan",
  !FEATURE_VISIBILITY.socialLegacy && "/kenangan",
  !FEATURE_VISIBILITY.dev && "/dev",
  !FEATURE_VISIBILITY.activity && "/activity",
  !FEATURE_VISIBILITY.trust && "/trust",
].filter((route): route is string => Boolean(route));

export function isHiddenRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return HIDDEN_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
