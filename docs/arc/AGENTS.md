# AGENTS.md — NEXAI OS v3.4

## Feedback System

### Overview
Sistem feedback dinamis yang dikelola sepenuhnya oleh Admin. Admin membuat survey campaign dengan pertanyaan dinamis, user mengisi survey, dan Admin menganalisis hasilnya melalui dashboard Feedback Center.

### Architecture
- **State**: All feedback data stored in AppContext (persisted to localStorage)
- **Types**: Defined in `src/types/index.ts`
- **Admin UI**: `src/components/admin/FeedbackCenter.tsx` rendered in `/admin?tab=feedback-center`
- **User UI**: Integrated in `/pengaturan` (Settings) under "Feedback & Saran" tab

### Survey Engine
- Admin creates SurveyCampaign with title, description, dates, status
- Each campaign has dynamic SurveyQuestions
- Question types: `rating`, `single_choice`, `multiple_choice`, `text`, `textarea`, `yes_no`
- Admin can CRUD campaigns and questions, toggle campaign status (DRAFT/ACTIVE/CLOSED/ARCHIVED)

### Survey Campaign
- Properties: Title, Description, Start Date, End Date, Status
- Statuses: DRAFT, ACTIVE, CLOSED, ARCHIVED
- Seed data includes 3 campaigns: Q3 2026 Feedback, Travel Experience, AI Review

### Feedback Visibility Control
- Controlled via `moduleFlags.feedback` in Admin Feature Flags
- If DISABLED, user sees "Belum ada survey aktif saat ini."

### Feedback Submission Tracking
- Each submission stores: userId, userName, answers[], submittedAt, appVersion
- User can submit once per campaign (duplicate check by userId + campaignId)
- Admin can view and delete submissions

### Feedback Analytics
Admin Feedback Center sub-tabs:

#### Overview
- Total Responses, Active Surveys, Avg Satisfaction, Total Surveys
- Recent submissions list

#### Surveys
- CRUD campaigns + questions
- Toggle campaign status

#### Responses
- View all submissions with full answers

#### Analytics
- **Module Satisfaction Scores**: Avg rating per module (Finance, Travel, Goals, AI)
- **Feature Popularity**: Most used features from single/multiple choice questions
- **Pain Point Analysis**: Text feedback grouped by user
- **Product Health Score** (0-100): Calculated from Satisfaction (40pts), Adoption (20pts), Completion (20pts), Sentiment (20pts)
- **Product Insights**: Auto-generated insights from data
- **Admin Recommendations**: Priority-based recommendations

### Feature Popularity
- Analyzed from single_choice and multiple_choice answers
- Displayed as ranked list in Analytics tab

### Pain Point Analysis
- Text feedback from all submissions
- Displayed with user attribution

### Product Health Score
- Satisfaction Score = (avg rating / 5) * 40
- Feature Adoption = (active surveys / total surveys) * 20
- Survey Completion = (submissions / expected) * 20
- Sentiment = (yes / total yes_no) * 20

### Product Insights
- Auto-generated: most loved feature, lowest engagement feature, satisfaction level, suggestion count

### Roadmap Voting
- Admin proposes features (PROPOSED/IN_DEVELOPMENT/COMPLETED)
- User votes: INTERESTED or NOT_INTERESTED
- Vote counts displayed per feature

## Key Files
- `src/types/index.ts` — SurveyCampaign, SurveyQuestion, SurveyAnswer, SurveySubmission, RoadmapFeature, FeedbackQuestionType
- `src/context/AppContext.tsx` — State management, CRUD functions, localStorage sync
- `src/components/admin/FeedbackCenter.tsx` — Admin Feedback Center with all sub-tabs
- `src/app/admin/page.tsx` — Admin page (imports FeedbackCenter component)
- `src/app/pengaturan/page.tsx` — User Settings with FeedbackForm component
- `src/components/Navbar.tsx` — Admin sidebar Feedback Center link
- `src/components/TopNavbar.tsx` — Route titles

## Seed Data
- 3 survey campaigns with total 13 questions
- 2 sample submissions with varied answer types
- 3 roadmap feature proposals with votes

---

# NEXAI OS v3.3 — Testimonial & Social Proof System

## Overview
Sistem social proof berupa testimonial pengguna yang dikelola admin. Testimonial bersifat publik (berbeda dengan Feedback yang internal). Admin memiliki kontrol penuh: aktivasi fitur, moderasi konten, persetujuan publikasi, dan penghapusan.

## Architecture
- **State**: All testimonial data stored in AppContext (persisted to localStorage key `nexai_testimonials`)
- **Types**: Defined in `src/types/index.ts`
- **Admin UI**: `src/components/admin/TestimonialCenter.tsx` rendered in `/admin?tab=testimonial-center`
- **User UI**: `src/app/testimoni/page.tsx` — form submission (2-step: form → preview → submit)
- **Public UI**: `src/app/testimonials/page.tsx` — public testimonial wall

## Status Workflow
```
DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → REJECTED → PUBLISHED → ARCHIVED
```

## Module Flags
- Controlled via `moduleFlags.testimonials` (ENABLED/DISABLED)
- If DISABLED, user sees "Testimonial Tidak Aktif" page
- Admin can toggle in Admin Feature Flags

## Testimonial Model
- Properties: id, userId, displayName, username, avatar, title, content, rating (1-5), category, socialMedia[], identityPreferences, status, isFeatured, isSuccessStory, moderationNote?, submittedAt, updatedAt
- Categories: Finance, Goals, Travel, Tasks, Projects, Wishlist, Teams, General Experience
- Social Media: Instagram, LinkedIn, GitHub, X (Twitter), TikTok, Website, Portfolio (icons: Camera, Link, Code, AtSign, Globe)
- Identity Preferences: showFullName, showUsernameOnly, hideSocialMedia, showProfilePhoto, allowPublicDisplay

## Anti-Spam
- User can only submit 1 testimonial (checked via userId)
- If existing testimonial exists and not ARCHIVED, user sees status page instead of form
- Duplicate submission detection by userId

## Admin TestimonialCenter — 6 Sub-tabs

### 1. Overview
- Stat cards: Total, Published, Pending Review, Avg Rating, Rejected
- Latest 3 testimonials preview

### 2. Pending Review
- All testimonials with status SUBMITTED or UNDER_REVIEW
- Actions: Approve & Publish, Moderate (with note), Feature, Mark Success Story, Delete

### 3. Published
- All PUBLISHED testimonials
- Actions: Archive, Moderate, Feature, Success Story, Delete

### 4. Featured
- Testimonials marked as isFeatured (shown in public carousel)
- Actions: Unfeature, Archive, Moderate, Delete

### 5. Analytics
- Rating Distribution (bar chart per star)
- Module Mentions (category frequency bar chart)
- Sentiment Analysis (mock: 82% positive, 13% neutral, 5% negative)
- Admin Insights: most loved feature, positive experience rate, social sharing count, success stories count

### 6. Success Stories
- Testimonials marked as isSuccessStory
- Actions: Unmark, Feature, Moderate, Archive, Delete

## Public Testimonials Wall (`/testimonials`)
- Hero section with header
- Success Stories highlight grid (top 3, gradient background)
- Featured Carousel with navigation (prev/next + dot indicators)
- Category filter buttons
- Testimonial card grid (3 columns) with staggered animation
- Empty state per category filter
- Respects identity preferences (show/hide name, photo, social media)

## User Testimoni Page (`/testimoni`)
- 2-step flow: Form → Preview → Submit
- Step 1 Form: rating stars, category selection, title, content
- Privacy Settings: toggle showFullName, showUsernameOnly, hideSocialMedia, showProfilePhoto, allowPublicDisplay
- Social Media: dynamic add/remove multiple platforms
- Step 2 Preview: shows how testimonial will appear publicly
- Submit: creates testimonial with SUBMITTED status
- Already submitted state: shows current testimonial status

## Key Files
- `src/types/index.ts` — Testimonial, TestimonialStatus, TestimonialCategory, SocialMediaProfile, IdentityPreferences, ModuleFlags.testimonials
- `src/context/AppContext.tsx` — testimonials state, seed data (6 testimonials), CRUD functions, localStorage sync
- `src/components/admin/TestimonialCenter.tsx` — Admin 6-sub-tab management
- `src/app/testimoni/page.tsx` — User testimonial submission form
- `src/app/testimonials/page.tsx` — Public testimonial wall
- `src/app/admin/page.tsx` — Admin page (imports TestimonialCenter)
- `src/components/Navbar.csx` — User sidebar link (/testimoni), admin sidebar link
- `src/components/TopNavbar.tsx` — Route titles for /testimoni and /testimonials

## Seed Data
- 6 testimonials with varied statuses, categories, ratings
- Statuses: 1 SUBMITTED, 1 UNDER_REVIEW, 2 PUBLISHED, 1 REJECTED, 1 ARCHIVED
- Includes featured, success story, and social media profiles
- Ratings: 5, 4, 5, 3, 2, 5 (avg ~4.0)
- Categories: Finance (2), Goals, Travel, General Experience, Tasks

---

# NEXAI OS v3.4 — Feedback & Testimonial Engagement Campaign System

## Overview
Sistem engagement campaign yang mengundang pengguna untuk berpartisipasi dalam feedback survey, testimonial, dan roadmap voting. Admin mengaktifkan campaign, sistem menampilkan popup undangan yang ramah dan tidak mengganggu, serta mengingat pilihan pengguna.

## Architecture
- **State**: All campaign data in AppContext (persisted to localStorage keys `nexai_campaigns`, `nexai_campaign_analytics`, `nexai_user_campaign_interactions`)
- **Types**: `Campaign`, `CampaignType`, `CampaignStatus`, `CampaignPriority`, `CampaignAudience`, `CampaignFrequency`, `PopupDismissStatus`, `CampaignAnalytics`, `UserCampaignInteraction`
- **Admin UI**: `src/components/admin/CampaignManager.tsx` rendered in `/admin?tab=campaigns`
- **User Popup**: `src/components/EngagementPopup.tsx` — global overlay in AppWrapper
- **User Banner**: `src/components/CampaignBanner.tsx` — top banner in workspace
- **User Center**: `src/app/campaigns/page.tsx` — Participation Center

## Campaign Model
- Properties: id, type, title, description, status, priority (1-4), audience, frequency, customDays?, startsAt, endsAt, link, createdAt, updatedAt
- Types: FEEDBACK, TESTIMONIAL, ROADMAP_VOTING, FUTURE
- Statuses: DRAFT, ACTIVE, SCHEDULED, COMPLETED, ARCHIVED
- Priority: 1 = Feedback, 2 = Testimonial, 3 = Roadmap Voting, 4 = Future

## Smart Timing Rules
- Popup tidak muncul saat login, unlock screen, PIN setup, atau biometric setup
- Popup hanya muncul setelah workspace berhasil dimuat, dengan minimal delay 5 detik
- Jika user memilih "Mungkin Nanti": simpan status REMIND_LATER, popup muncul kembali setelah frequency (3/7/14 hari, diatur Admin)
- Jika user memilih "Jangan tampilkan lagi": simpan status DISMISSED
- Jika user sudah submit feedback/testimonial/vote: popup tidak ditampilkan
- Hanya satu popup dalam satu waktu (prioritas tertinggi yang ditampilkan)

## Admin CampaignManager — 4 Sub-tabs
1. **Active Campaigns** — List campaign aktif, actions: Complete, Archive, Delete. Tombol "New Campaign".
2. **Scheduled Campaigns** — Campaign terjadwal, actions: Activate, Archive, Delete.
3. **Completed Campaigns** — Campaign selesai/diarchived, actions: Reactivate, Unarchive, Delete.
4. **Campaign Analytics** — Stat cards (Total Views/Started/Completed), per-campaign analytics dengan completion rate bar.

## User Engagement Popup
- Centered overlay modal dengan backdrop blur
- Icon + emoji sesuai campaign type
- Tombol: action (Isi Sekarang/Beri Testimoni/Vote Sekarang) + Mungkin Nanti + Dismiss
- Muncul 5 detik setelah workspace termuat, tidak di halaman admin
- Hanya satu popup dalam satu waktu berdasarkan prioritas

## Campaign Status Banner
- Top banner kecil di workspace (non-admin), warna sesuai campaign type
- Link langsung ke campaign, tombol dismiss (X)
- Tidak muncul jika campaign sudah dikerjakan atau didismiss

## Participation Center (`/campaigns`)
- 3 tabs: Aktif, Ditunda, Selesai
- Each campaign: title, description, date range, link to action
- Status indicator: submitted/not submitted

## Key Files
- `src/types/index.ts` — Campaign types
- `src/context/AppContext.tsx` — campaigns state, seed data (3 campaigns), CRUD, user interactions, localStorage
- `src/components/admin/CampaignManager.tsx` — Admin 4-sub-tab campaign management
- `src/components/EngagementPopup.tsx` — Global campaign engagement popup
- `src/components/CampaignBanner.tsx` — Workspace campaign status banner
- `src/app/campaigns/page.tsx` — User Participation Center
- `src/components/AppWrapper.tsx` — Popup + banner integration
- `src/app/admin/page.tsx` — Admin sidebar Campaigns link
- `src/components/Navbar.tsx` — User sidebar + mobile nav Campaigns link
- `src/components/TopNavbar.tsx` — Route title

## Seed Data
- 3 campaigns: FEEDBACK (ACTIVE, Priority 1), TESTIMONIAL (ACTIVE, Priority 2), ROADMAP_VOTING (SCHEDULED, Priority 3)
- Campaign analytics with mock view/started/completed/dismissed counts

---

# NEXAI OS v3.4.1 — Smart Testimonial Campaign Eligibility System

## Overview
Menambahkan sistem eligibility dan participation tracking untuk testimonial campaign. User yang sudah memberikan testimonial tidak akan menerima popup testimonial lagi. Setiap user hanya memiliki satu testimonial, dapat mengeditnya, dan admin memiliki kontrol penuh.

## Module 1: Testimonial Participation Tracking
- **Status**: NEVER_SUBMITTED, SUBMITTED, PUBLISHED, ARCHIVED, REJECTED
- Tracked via `userTestimonialStatuses` state in AppContext (persisted to `nexai_user_testimonial_statuses`)
- Updated automatically when testimonial is added or status changes

## Module 2-3: Eligibility Rules & Engine
- Before showing popup: validate `Campaign Active AND User Eligible AND Never Submitted`
- `getNextCampaignForUser()` now checks:
  1. Audience eligibility (`isUserEligibleForCampaign`)
  2. Whether user already submitted (`hasUserSubmittedForCampaign`)
  3. Interaction history (dismissal/remind later timing)
- `hasUserSubmittedForCampaign()` for TESTIMONIAL type uses `getUserTestimonialStatus()` instead of raw testimonials array

## Module 4: Participation Badge
- Profile page shows badge based on testimonial status:
  - `PUBLISHED` → "⭐ Kontributor NEXAI" with star icon
  - `SUBMITTED`/`ARCHIVED` → "📝 Testimoni Terkirim"
  - `REJECTED` → "Testimoni Ditolak"

## Module 5: Admin Analytics Update
- Testimonial Center Overview now includes "Participation Overview" section:
  - Total User (mock: 8)
  - Sudah Testimoni (unique users with non-archived testimonials)
  - Eligible (never submitted)
  - Partisipasi (percentage)

## Module 6: Testimonial Resubmission Policy
- Default: 1 User = 1 Testimonial
- User sees "My Testimonial" view with existing testimonial card
- "Edit Testimoni" button switches to form pre-filled with existing data
- Edit flow uses `resubmitTestimonial()` which updates existing testimonial and sets status back to SUBMITTED
- After resubmit, testimonial re-enters review queue

## Module 7: Admin Override
- Campaign `resubmissionPolicy` field: `DISABLED` | `ALLOWED` | `FORCED`
- Shown in create campaign form only for TESTIMONIAL type
- Default: `DISABLED`

## Module 8: Future Campaign Support
- `isUserEligibleForCampaign()` is a general-purpose function reusable for any campaign type
- Each campaign type defines its own participation/completion check via `hasUserSubmittedForCampaign()`
- Architecture designed for Feedback, Roadmap Voting, Beta Testing, Feature Validation

## Module 9: Campaign Targeting Improvement
- New audience: `USERS_WITHOUT_TESTIMONIAL`
- `isUserEligibleForCampaign()` checks all audience types:
  - FREE_USERS/PRO_USERS: based on `currentUser.plan`
  - USERS_WITH_GOALS: `goals.length > 0`
  - USERS_WITH_TRAVEL: `trips.length > 0`
  - USERS_WITH_AI_USAGE: `aiUsage.used > 0`
  - USERS_WITHOUT_TESTIMONIAL: `getUserTestimonialStatus() === NEVER_SUBMITTED`

## Key Files Changed
- `src/types/index.ts` — New types: `TestimonialParticipationStatus`, `UserTestimonialStatus`, `ResubmissionPolicy`, `CampaignAudience` expanded
- `src/context/AppContext.tsx` — `userTestimonialStatuses` state, `getUserTestimonialStatus`, `resubmitTestimonial`, `isUserEligibleForCampaign`, eligibility logic in `getNextCampaignForUser`
- `src/app/testimoni/page.tsx` — Edit flow with `resubmitTestimonial`, Edit Testimoni button, `Edit3` icon
- `src/components/admin/TestimonialCenter.tsx` — Participation Overview stats in Overview tab
- `src/components/admin/CampaignManager.tsx` — USERS_WITHOUT_TESTIMONIAL audience option, resubmission policy selector
- `src/app/profile/page.tsx` — Participation badge in profile card

## Success Criteria

## Phase 14 Deployment Status

- Production topology: MySQL + Next.js Docker, native Nginx reverse proxy.
- Local isolated validation passed for build, empty database migration/seed, container health, and Nginx route proxying.
- Do not mark public go-live ready until the Ubuntu VPS, DNS/TLS, authentication, and full CRUD validation are executed. Current public verdict: `DEPLOYMENT FAILED`.
- Reference: `docs-backend/progress-log-backend-0014.md`.
- ✔ User yang belum pernah memberikan testimonial menerima popup
- ✔ User yang sudah pernah memberikan testimonial tidak menerima popup lagi
- ✔ User dapat mengedit testimonial yang sudah ada (resubmit)
- ✔ Admin dapat melihat statistik partisipasi
- ✔ Admin dapat memilih audience "Only Users Without Testimonial"
- ✔ Sistem siap digunakan kembali untuk campaign lain di masa depan

---

# NEXAI OS v3.4.2 — Scheduled Feedback & Testimonial Reminder Engine

## Overview
Menambahkan sistem reminder terjadwal agar pengguna yang belum berpartisipasi dalam feedback atau testimonial campaign mendapatkan pengingat otomatis pada jam 12:00 dan 21:00 waktu lokal. Reminder hanya muncul kepada pengguna eligible yang belum menyelesaikan campaign.

## Reminder Schedule
- **Default schedule**: 12:00 Siang dan 21:00 Malam (waktu lokal pengguna)
- Admin dapat mengubah jam reminder dan menonaktifkan/mengaktifkan reminder
- Cek jadwal dilakukan setiap 1 menit via `setInterval`

## Eligibility Check
Reminder hanya muncul jika semua kondisi terpenuhi:
1. Campaign Active (masih dalam periode startsAt-endsAt)
2. User Eligible (audience matching, termasuk USERS_WITHOUT_TESTIMONIAL)
3. User Not Completed (belum pernah submit)
4. Popup belum ditampilkan di sesi ini (session protection)

## Session Protection
- Dalam satu sesi aplikasi, maksimal 1 campaign popup ditampilkan
- Jika user sudah melihat popup (termasuk initial 5s popup), jangan tampilkan reminder terjadwal
- Jika user klik "Mungkin Nanti", popup tidak muncul lagi di sesi yang sama
- Tunggu sesi berikutnya (buka ulang aplikasi) pada jadwal reminder

## Missed Reminder Handling
- Jika aplikasi tidak dibuka pada jam 12:00 atau 21:00, reminder yang terlewat tidak ditampilkan
- Tunggu jadwal berikutnya

## Priority System
- Feedback (Priority 1) > Testimonial (Priority 2) > Future (Priority 3)
- Hanya satu campaign dengan prioritas tertinggi yang ditampilkan

## Popup Content
- **Feedback**: "📝 Kami Ingin Mendengar Pendapat Anda" → [Isi Sekarang] [Mungkin Nanti]
- **Testimonial**: "⭐ Bagikan Pengalaman Anda" → [Beri Testimoni] [Mungkin Nanti]

## Campaign Banner
- Banner kecil di Workspace mengikuti aturan eligibility yang sama dengan popup
- Menampilkan judul campaign dan tombol aksi

## Admin Settings
- **Enable Scheduled Reminder**: toggle on/off per campaign
- **Reminder Time 1**: default 12:00 (bisa diubah)
- **Reminder Time 2**: default 21:00 (bisa diubah)

## Reminder Analytics
- **Reminder Sent**: total reminder yang dikirim
- **Reminder Viewed**: popup yang dilihat user
- **Reminder Clicked**: user mengklik tombol aksi
- **Reminder Conversion Rate**: perbandingan clicked vs sent
- Tracked via `reminderLogs` (persisted to `nexai_reminder_logs`)

## Key Files Changed
- `src/types/index.ts` — `reminderEnabled`, `reminderTime1`, `reminderTime2` on Campaign; `ReminderLog` type; `CampaignAnalytics` extended
- `src/context/AppContext.tsx` — `reminderLogs` state, `logReminderAction`, default reminder analytics in `addCampaign`
- `src/components/AppWrapper.tsx` — schedule checker (setInterval 60s), session protection (useRef), initial 5s popup with session guard
- `src/components/EngagementPopup.tsx` — `logReminderAction("VIEWED")` on mount, `logReminderAction("CLICKED")` on action click
- `src/components/admin/CampaignManager.tsx` — reminder settings toggle + time pickers in create form, reminder stat cards + per-campaign breakdown
- `AGENTS.md` — this documentation

## Success Criteria
- ✔ Feedback dan Testimonial Campaign memiliki reminder otomatis pada 12:00 Siang dan 21:00 Malam
- ✔ Reminder hanya muncul kepada pengguna yang masih memenuhi syarat dan belum berpartisipasi
- ✔ Sistem menghentikan reminder otomatis setelah pengguna menyelesaikan feedback/testimonial
- ✔ Session protection: maksimal 1 popup per sesi aplikasi
- ✔ Missed reminder handling: tidak menampilkan reminder yang terlewat
- ✔ Admin dapat mengatur jadwal reminder dan menonaktifkannya
- ✔ Reminder analytics: Sent, Viewed, Clicked per campaign

---

# NEXAI OS v3.5 — Admin Account Management & Trust Transparency Center

## Overview
Fitur yang meningkatkan keamanan akun admin, pengelolaan akun admin, transparansi privasi kepada pengguna, dan kepercayaan pengguna terhadap NEXAI. NEXAI mengusung Privacy First, AI Powered, User Owned Data.

## Module 1: Admin Profile (`src/components/admin/AdminProfile.tsx`)
- Halaman Profile di Admin Console (`/admin?tab=profile`)
- Info: Foto Profil (avatar), Nama, Username, Email, Role, Tanggal Bergabung, Last Login
- Sections: Personal Information, Account Information, Security, Activity

## Module 2: Admin Logout
- Tombol Logout pada TopNavbar Admin (icon merah) dan Admin Profile page
- Confirmation Modal: "Apakah Anda yakin ingin keluar?" [Batal] [Logout]
- Setelah logout: Redirect ke Login Page
- Flow: logout() → router.push("/login")

## Module 3-4: Admin Account Settings
- Change Name, Username, Email, Password, Foto Profil (mock state, belum backend)
- **Change Email**: Current Email → New Email → Confirm Email → Mock verification
- **Change Password**: Current Password → New Password → Confirm Password
- Validasi: Minimum Length (6), Strong Password Indicator (Lemah/Sedang/Kuat/Sangat Kuat)
- Mock implementation (no backend)

## Module 5: Security Overview
- Last Login (timestamp + location + device dari loginHistory)
- Login Devices (mock: Chrome pada Windows, alamat IP, lokasi)
- Recent Activity (mock timeline: login, ubah pengaturan, akses audit log, lihat dashboard)
- Password Last Changed (mock: 15 Januari 2025)

## Module 6-14: Public Trust Center (`/trust`)
Halaman publik diakses tanpa login. Terdapat sticky navigation dengan 11 sections:

### Overview
- Trust Score Dashboard cards: Privacy Protection (98%), Encryption Status (100%), AI Permissions (85%), Backup Status (95%)
- Progress bar per metric

### How Your Data Works
- 4 langkah visual: User Membuat Data → Data Dienkripsi → Data Disimpan → Hanya Anda yang Bisa Membaca

### End-to-End Encryption
- Bahasa sederhana: "Data Anda dikunci sebelum disimpan. Administrator NEXAI tidak memiliki kunci."
- Visual: Yang Dienkripsi vs Tidak Bisa Dibaca Admin

### What Admin Can See
- Visual checklist vs X marks
- Admin bisa lihat: Jumlah pengguna, paket langganan, penggunaan AI, statistik sistem
- Admin tdk bisa lihat: Catatan pribadi, target, pengeluaran, wishlist, perjalanan, dll

### What AI Can Access
- AI hanya jika user beri izin (toggle example: Task, Finance, Goals, Wishlist)
- Jika izin dimatikan: AI tidak bisa akses data

### Database Transparency
- Disimpan: User ID, Email, Subscription Plan, Encrypted Data, Settings
- Bukan: Task Asli, Goal Asli, Catatan Asli, Pengeluaran Asli

### Data Flow Visualization
- Standar Flow: User → Encrypt → Database → Encrypted Data
- AI Flow: User → Grant Permission → AI Analysis → Result → User

### Privacy Comparison
- Aplikasi Tradisional: Admin Bisa Membaca Data (red, 100% bar)
- NEXAI: Admin Tidak Bisa Membaca Data Pribadi (green, 0% bar)

### AI Transparency Center
- Per feature: Task Breakdown (Gemini, Allowed), Finance Analysis (Gemini, Allowed), etc.
- Menampilkan: data used, provider, status (Allowed/Disallowed)

### Trust FAQ
- 6 FAQ dengan accordion expand
- Pertanyaan: Admin bisa baca catatan? AI selalu baca data? dll.

### Trust Score Dashboard
- Privacy Protection, Encryption Status, AI Permissions, Backup Status
- Overall Trust Score: 94.5%

## Module 15: Navigation Updates
### Admin Navigation
- Navbar.tsx admin sidebar: Added "Profile & Security" → "Admin Profile"
- admin/page.tsx sidebar: Added "Profile & Security" → "Admin Profile" (violet highlight)
- TopNavbar.tsx: Logout button (red icon) visible only for admin, with confirmation modal

### User Navigation
- Navbar.tsx user sidebar: Added "Trust Center" link with ShieldCheck icon
- Mobile bottom nav: Added "Trust" button

### Footer Component (`src/components/Footer.tsx`)
- New reusable Footer component
- Links: Trust Center, End-to-End Encryption, Data Ownership, FAQ Privasi, Pengaturan Privasi
- Tagline: "NEXAI — Privacy First. AI Powered. User Owned Data."
- Copyright with year

## Public Route
- `/trust` added to `isPublicRoute` in AppWrapper.tsx — accessible without login
- Footer rendered for public routes and normal routes

## Key Files
- `src/components/admin/AdminProfile.tsx` — Admin Profile page with settings, security, logout
- `src/app/trust/page.tsx` — Public Trust Center with 11 sections
- `src/components/Footer.tsx` — Global footer component
- `src/app/admin/page.tsx` — Added Profile tab to sidebar + render (removed "Workspace Area" back link)
- `src/components/Navbar.tsx` — Added Trust Center (user) + Admin Profile (admin)
- `src/components/TopNavbar.tsx` — Added admin logout button + modal (no redirect to /login), route title for /trust
- `src/components/AppWrapper.tsx` — Added /trust as public route, added Footer rendering, added logout→onboarding reset
- `AGENTS.md` — this documentation

## Architecture
- All data is mock/state-based (no backend)
- Authentication check: `currentUser.username === "admin"` for admin status
- **Logout flow**: `logout()` sets `isLoggedIn=false` → AppWrapper `useEffect` detects change → resets `step` to `"onboarding"`, `authView` to `"login"`, `onboardingSlide` to 0, clears `authenticatedUser` — user sees welcome/introduction carousel, must login ulang (tidak redirect ke /login, tidak ke biometric)
- Admin sidebar "Workspace Area" back link dihapus
- Trust Center is fully public — no login required
- Trust page uses client-side sticky navigation for section jumping
- Footer rendered on both public routes and authenticated routes

## Success Criteria
- ✔ Admin memiliki Profile Page, Logout, Change Email, Change Password, Security Overview
- ✔ NEXAI memiliki Public Trust Center dengan End-to-End Encryption Explanation, Database Transparency, AI Transparency, Data Flow Visualization, Privacy FAQ, dan User Education Layer
- ✔ Navigasi diperbarui: admin sidebar profile, user sidebar trust center, footer
- ✔ Halaman `/trust` dapat diakses publik tanpa login
- ✔ Build sukses ✅ (0 errors, hanya pre-existing warnings)

---

# NEXAI OS v4.0 — Product Stabilization & Persistence Layer

## Overview
Menyempurnakan fondasi aplikasi: local persistence (IndexedDB via Dexie.js), offline-first architecture, deployment readiness (Docker), dan standardisasi error/loading/empty states.

## Module 1: IndexedDB Persistence (Dexie.js)

### Installed Dependency
- `dexie@4.4.4` — IndexedDB wrapper library

### New Files
- `src/lib/db.ts` — Dexie database schema (`NEXAIDatabase` class with `store` table)
- `src/lib/storageService.ts` — `StorageService` class abstraction layer

### Architecture
#### Database Schema (`src/lib/db.ts`)
- `NEXAIDatabase` class extends `Dexie`
- Single `store` table with `key` as primary key
- Each entry: `{ key: string, value: string, updatedAt: string }`
- Database name: `nexai_db`

#### StorageService (`src/lib/storageService.ts`)
- **Abstraction layer** between AppContext and persistence (replaces direct `localStorage` calls)
- **Dual-write strategy**: writes to both `localStorage` (sync, immediate) and IndexedDB via Dexie (async, persisted)
- **Init flow**: `storageService.init()` → migrates all `nexai_*` keys from localStorage → Dexie → warms in-memory cache
- **API**: `getItem(key)`, `setItem(key, value)`, `removeItem(key)`, `clear()` — same interface as localStorage
- **Cache**: In-memory Map for fast synchronous reads during SSR/hydration
- **Prefix filter**: Only migrates/manages `nexai_*` prefixed keys
- **Non-`nexai_*` keys** (e.g. `shared_goal_*`, `shared_trip_*`, `pomodoro_*`, `focus_minutes_*`) still use raw `localStorage` directly at their usage sites

### Changes
- `src/context/AppContext.tsx`:
  - Added `import { storageService } from "@/lib/storageService"`
  - All 19 `localStorage.getItem("nexai_*")` → `storageService.getItem("nexai_*")`
  - All 19 `localStorage.setItem("nexai_*", ...)` → `storageService.setItem("nexai_*", ...)`
  - Added `useEffect(() => { storageService.init() }, [])` for migration on mount
  - Previous: 38 direct localStorage calls; Now: all proxied through StorageService

- `src/components/AppWrapper.tsx`:
  - Added `import { storageService } from "@/lib/storageService"`
  - `localStorage.getItem("nexai_registered_users")` → `storageService.getItem("nexai_registered_users")`
  - `localStorage.setItem("nexai_registered_users", ...)` → `storageService.setItem("nexai_registered_users", ...)`

### Types
- `src/types/index.ts`: Added `SyncStatus` type (`"SYNCED" | "PENDING" | "CONFLICT"`) and `BaseEntity` interface (`{ version?: number, syncStatus?: SyncStatus }`) for future sync layer

## Module 2: Docker & Deployment Infrastructure

### New Files
- `Dockerfile` — Multi-stage build (Node.js 20 Alpine)
  - **Builder stage**: `npm ci`, `npm run build` (standalone output)
  - **Runner stage**: minimal `node:20-alpine`, `nextjs` user, exposes port 3000, serves with `server.js`
- `nginx.conf` — Nginx reverse proxy config
  - Upstream to `nextjs:3000`
  - Gzip compression, WebSocket support, SW passthrough
  - 120s timeouts, 50MB client max body
- `docker-compose.yml` — Two services:
  - `nextjs`: Builds from Dockerfile, internal port 3000
  - `nginx`: Alpine, ports 80:80 / 443:443, reverse proxy to nextjs
  - Shared `nexai-network` bridge network
- `.dockerignore` — Excludes `node_modules`, `.git`, `.next`, etc.
- `scripts/docker-helper.ps1` — PowerShell helper with commands: `build`, `start`, `stop`, `restart`, `logs`, `clean`, `rebuild`

### Configuration
- `next.config.ts`: Added `output: "standalone"` for self-contained Docker builds

## Key Decisions & Architecture Notes
- **Dexie not accessed directly from UI** — all persistence goes through `StorageService` abstraction, AppContext never imports Dexie directly
- **Dual-write pattern**: All writes go to both localStorage (immediate sync) and IndexedDB (async persistence) — ensures zero disruption to existing synchronous code paths
- **Migration**: `storageService.init()` handles one-time migration from localStorage → Dexie on first load; subsequent loads read from cache (pre-warmed from Dexie)
- **Docker**: Standard nginx reverse proxy pattern for production; `output: "standalone"` for minimal image size
- **Sync types**: `BaseEntity` and `SyncStatus` defined in types but NOT yet applied to existing interfaces — deferred to future sync layer implementation

## Key Files
- `src/lib/db.ts` — Dexie database schema
- `src/lib/storageService.ts` — StorageService abstraction layer
- `src/context/AppContext.tsx` — Updated to use StorageService (all localStorage → storageService)
- `src/components/AppWrapper.tsx` — Updated to use StorageService for registered users
- `src/types/index.ts` — Added `BaseEntity`, `SyncStatus`
- `Dockerfile` — Multi-stage Docker build
- `nginx.conf` — Nginx reverse proxy
- `docker-compose.yml` — Production orchestration
- `scripts/docker-helper.ps1` — Docker helper commands
- `next.config.ts` — Added `output: "standalone"`

## Build Status
- ✅ Build sukses (0 errors, only pre-existing warnings)
- ✅ Output mode `standalone` compatible with Dexie, next-pwa, all existing components

---

# NEXAI OS v4.1 — Marketing Website & Landing Experience

## Overview
Membangun 6 halaman landing website profesional yang menjelaskan NEXAI kepada pengunjung baru. Seluruh konten dikelola melalui Admin CMS, bukan hardcoded.

## Architecture
- **6 Landing Pages**: Home, Features, Philosophy, Developer, Download, Contact — semuanya public routes
- **CMS**: Admin mengelola konten landing via admin panel tab "Landing Page CMS"
- **State**: Landing content disimpan di AppContext (persisted via StorageService, key `nexai_landing_content`)
- **Routing**: Landing pages di `/landing/*`, ditambahkan ke `isPublicRoute` di AppWrapper
- **Design**: Dark mode first, premium SaaS, glassmorphism, gradient ungu NEXAI, mobile-first responsive

## New Files

### Types
- `src/types/index.ts` — Added: `LandingHero`, `LandingFeature`, `LandingPhilosophy`, `LandingDeveloper`, `LandingDownload`, `LandingContact`, `LandingFAQ`, `LandingSEO`, `LandingTestimonialHighlight`, `LandingContent`

### Seed Data
- `src/data/landing.ts` — Full marketing content:
  - Hero dengan headline & subheadline
  - 14 features across 5 categories
  - 5 filosofi (Personal OS, Data Ownership, Privacy First, AI Consent, Local First)
  - Developer profile dengan bio, vision, story, roadmap
  - 5 download guides (Android, iOS, Windows, macOS, Linux)
  - 6 contact channels + business email
  - 6 FAQ items
  - SEO metadata
  - 3 testimonial highlights

### Components
- `src/components/landing/LandingNavbar.tsx` — Fixed navigation bar untuk landing pages, link ke semua halaman, CTA Install & Masuk, mobile hamburger menu

### Admin CMS
- `src/components/admin/CMSPage.tsx` — Full CMS management:
  - 8 tabs: Hero, Features, Philosophy, Developer, Download, Contact, FAQ, Testimonials
  - CRUD untuk Features (add/delete/edit)
  - CRUD untuk FAQ (add/delete/edit)
  - Edit untuk Hero, Philosophy, Developer, Download, Contact
  - Testimonials tab: info bahwa testimonial dikelola dari Testimonial Center

### Pages
- `src/app/landing/page.tsx` — **Home**: Hero dengan headline+CTA, 6 Core Benefits cards, Testimonial Highlights (3 cards), Trust Section (4 filosofi), Final CTA
- `src/app/landing/features/page.tsx` — **Features**: 5 kategori (Productivity, Finance, Collaboration, Privacy, AI Assistance), 14 features dengan deskripsi + benefits list
- `src/app/landing/philosophy/page.tsx` — **Philosophy**: 5 prinsip dengan icon + deskripsi lengkap, layout timeline-style
- `src/app/landing/developer/page.tsx` — **Developer**: Foto developer, nama, bio, Visi, Cerita (founder story), Roadmap
- `src/app/landing/download/page.tsx` — **Download**: Auto-detect device (Android/iOS/Windows/macOS/Linux), tab switching, panduan instalasi PWA per platform, fallback info
- `src/app/landing/contact/page.tsx` — **Contact**: 5 contact channels (Email, GitHub, LinkedIn, Instagram, WhatsApp), mock contact form dengan success state

## Modified Files

### AppWrapper (`src/components/AppWrapper.tsx`)
- `isPublicRoute` now includes `pathname?.startsWith("/landing")` — semua landing pages bisa diakses tanpa login

### Admin Page (`src/app/admin/page.tsx`)
- Added new sidebar section "Marketing" → "Landing Page CMS" (emerald highlight)
- Added rendering for `currentTab === "cms"` → `<CMSPage />`
- Added import for `CMSPage` component

### AppContext (`src/context/AppContext.tsx`)
- Added import `LandingContent` type + `initialLandingContent` seed
- Added `landingContent` state (useState with localStorage init + seed fallback)
- Added CRUD functions:
  - `updateLandingContent(partial)` — update entire LandingContent
  - `updateLandingHero(hero)` — update Hero section
  - `updateLandingFeature(id, partial)` — update single feature
  - `addLandingFeature(feature)` — add new feature
  - `deleteLandingFeature(id)` — remove feature
  - `updateLandingPhilosophy(id, partial)` — update philosophy entry
  - `updateLandingDeveloper(dev)` — update developer info
  - `updateLandingDownload(dl)` — update download guides
  - `updateLandingContact(contact)` — update contact info
  - `updateLandingFAQ(id, partial)` — update single FAQ
  - `addLandingFAQ(faq)` — add FAQ
  - `deleteLandingFAQ(id)` — remove FAQ
- Added `useEffect` for localStorage sync via StorageService
- Added all to `AppContextType` interface + context value

### Types (`src/types/index.ts`)
- Added `LandingContent` and related interfaces as described above

## Design Principles
- **Premium SaaS theme**: Dark mode first, clean typography, generous spacing
- **Glassmorphism**: Backdrop blur, semi-transparent borders, subtle glow effects
- **NEXAI purple gradient**: `from-violet-600 to-indigo-600` for primary actions
- **Mobile-first responsive**: All sections stack properly on mobile, hamburger menu for navigation
- **Animations**: Framer Motion fade-up on scroll for sections, page transitions

## Public Routes
Landing pages are fully accessible without login, joining existing public routes:
- `/travel/share` — Trip sharing
- `/trust` — Trust Center
- `/landing` — Marketing Home
- `/landing/features`
- `/landing/philosophy`
- `/landing/developer`
- `/landing/download`
- `/landing/contact`

## Pages Created (6)
| Route | Page | Purpose |
|-------|------|---------|
| `/landing` | Home | Hero, benefits, testimonials, trust, final CTA |
| `/landing/features` | Features | 14 features in 5 categories |
| `/landing/philosophy` | Philosophy | 5 core principles |
| `/landing/developer` | Developer | Founder story, vision, roadmap |
| `/landing/download` | Download | PWA install guides per platform |
| `/landing/contact` | Contact | Contact info + mock form |

## Routing Changes (v4.1 fix)
- **`/`** → redirects to `/landing` (marketing homepage, bukan `/workspace`)
- **`Masuk` button** → navigates to `/login` (not `/`), triggers AppWrapper auth flow
- **After login** → `handleCompleteBiometric` routes to `/workspace` (user) or `/admin` (admin)
- **`/workspace`** → hanya diakses setelah login (dashboard PWA)
- **`/login`** → stub page, AppWrapper menampilkan auth overlay di atasnya

## Key Decisions
- All landing content editable from Admin CMS — no hardcoded text
- Landing pages are separate from app auth flow (public routes)
- User clicks "Install" → `/landing/download`; clicks "Masuk" → `/login` (triggers auth)
- Testimonial highlights sourced from existing Testimonial System data
- Download page detects device/platform automatically for recommended guide
- Admin sidebar has dedicated "Marketing" section for CMS

## Build Status
- ✅ Build sukses (53 pages, 0 errors, only pre-existing warnings from other files)
- ✅ 6 new landing pages all compile successfully
- ✅ CMS tab fully functional

---

# NEXAI OS v4.2 — Smart Download Experience Revision

## Overview
Revisi total halaman Download NEXAI. Deteksi perangkat pengguna terlebih dahulu, lalu hanya menampilkan aksi yang relevan. Tidak ada tombol yang tidak berfungsi, tidak ada instruksi yang tidak relevan.

## Smart Installation Strategy
Pendekatan baru: jangan menampilkan semua opsi instalasi sekaligus. Deteksi perangkat dan browser pengguna, lalu hanya tampilkan satu tombol CTA yang sesuai:

- **Supported**: Tampilkan "Install NEXAI"
- **Unsupported**: Tampilkan "Panduan Instalasi"

## Device Detection Rules

### Install Support Detection (`src/lib/deviceDetector.ts`)

Deteksi OS dan browser dari User Agent:

```ts
osVersion  // "Windows 11", "macOS 14.5", "Android 14", "iOS 17.4"
browser    // "Chrome", "Edge", "Safari", "Firefox"
deviceType // "mobile" | "tablet" | "desktop"
```

### Supported Combinations (Install NEXAI button)
| OS | Browser |
|----|---------|
| Android | Chrome |
| Android | Edge |
| Windows | Chrome |
| Windows | Edge |
| macOS | Chrome |
| macOS | Edge |
| Linux | Chrome |
| Linux | Edge |

### Unsupported Combinations (Panduan Instalasi button)
| OS | Browser | Why |
|----|---------|-----|
| iPhone/iPad | Safari | No beforeinstallprompt, must use Add to Home Screen |
| Any | Firefox | PWA support inconsistent |
| Any | Other | Not supported |

## PWA Install Flow (Supported Devices)

```
User clicks "Install NEXAI"
  ↓
Modal opens: "Menyiapkan Instalasi NEXAI"
  ↓
Progress animation: 0% → 25% → 50% → 75% → 100%
  ↓
Checklist animation:
  ✓ Memeriksa perangkat
  ✓ Menyiapkan aplikasi
  ✓ Mengaktifkan mode offline
  ✓ Menyelesaikan persiapan
  ↓
deferredPrompt.prompt()
  ↓
If accepted → "NEXAI Berhasil Dipasang" + link ke Workspace
If cancelled → "Anda dapat menginstal NEXAI kapan saja melalui tombol Install."
```

## iOS Wizard Flow (Unsupported — Safari + iPhone/iPad)

```
User clicks "Panduan Instalasi"
  ↓
Modal opens with phone mockup
  ↓
Step 1: Share button illustration → "Lanjut"
  ↓
Step 2: Add to Home Screen → "Lanjut"
  ↓
Step 3: Konfirmasi Add → "Selesai"
```

3 langkah visual dengan ilustrasi mockup iPhone:
- Step indicator dots
- Phone frame with screen content
- Visual cues untuk button position
- Non-technical language

## Unsupported Browser Flow (Firefox / Other)

```
User clicks "Panduan Instalasi"
  ↓
Modal opens with 4-step generic guide
  ↓
1. Buka menu browser (⋮ atau ☰)
2. Pilih "Install App" atau "Install"
3. Konfirmasi instalasi
4. NEXAI siap digunakan
```

## Download Page UX Principles
- Seperti Steam, Discord, Notion, Spotify, Linear — bukan seperti halaman dokumentasi
- Tidak ada tab platform manual (Android/Windows/macOS/Linux tabs dihapus)
- Tidak ada tombol yang sia-sia
- Tidak ada instruksi yang membingungkan
- Pengguna tidak perlu memahami: Address Bar, Browser Menu, beforeinstallprompt, PWA

## Device Status Card
Kartu informasi yang muncul setelah hero, menampilkan:
- **Perangkat Anda**: OS version (e.g., "Windows 11")
- **Browser**: Nama browser (e.g., "Google Chrome")
- **Status**: "✓ Instalasi Langsung Didukung" (hijau) atau "⚠ Membutuhkan Instalasi Manual" (kuning)

## CTA Logic
Hanya satu tombol CTA yang ditampilkan:
- **SUPPORTED**: [ Install NEXAI ] — gradient violet, opens install modal
- **UNSUPPORTED**: [ Panduan Instalasi ] — zinc/border, opens wizard

## Analytics Events (localStorage-based)
| Event | Trigger |
|-------|---------|
| INSTALL_PAGE_VISITED | User masuk halaman download |
| INSTALL_SUPPORTED | Device & browser mendukung install langsung |
| INSTALL_UNSUPPORTED | Device & browser tidak mendukung |
| INSTALL_STARTED | User klik Install NEXAI |
| INSTALL_COMPLETED | User menerima prompt install |
| INSTALL_CANCELLED | User membatalkan prompt install |
| GUIDE_OPENED | User membuka Panduan Instalasi |
| GUIDE_COMPLETED | User menyelesaikan wizard |

Data disimpan di localStorage dengan key `nexai_install_events`. Belum ada backend/sinkronisasi.

## Key Files Changed
- `src/types/index.ts` — Updated `InstallEventType` with new event names, expanded `DeviceInfo` with `deviceType`, `osVersion`, `isInstallSupported`
- `src/lib/deviceDetector.ts` — Added `checkInstallSupport()`, `isIOS()`, device type detection, OS version parsing
- `src/lib/installAnalytics.ts` — No logic change (event types updated in types)
- `src/components/landing/InstallModal.tsx` — Complete rewrite: 3 modes (`install`, `ios-wizard`, `guide`), progress+checklist animation, prompt handler, iOS wizard with phone mockup, cancelled state
- `src/app/landing/download/page.tsx` — Complete rewrite: no platform tabs, single contextual CTA, device status card, deferredPrompt capture at page level
- `AGENTS.md` — this documentation

## Success Criteria
- ✔ Pengguna tidak perlu memahami address bar, browser menu, beforeinstallprompt, PWA
- ✔ Jika perangkat mendukung: tombol [ Install NEXAI ]
- ✔ Jika tidak mendukung: tombol [ Panduan Instalasi ]
- ✔ Tidak ada tombol yang sia-sia
- ✔ Tidak ada instruksi yang membingungkan (iOS wizard visual, non-teknis)
- ✔ Pengalaman instalasi terasa modern dan premium (seperti Steam/Discord/Notion)

---

# NEXAI OS v5.0 — Fullstack Backend Foundation v1.0

## Overview
Membangun fondasi backend Next.js fullstack yang bersih, scalable, terenkripsi, dan modular dengan database MySQL dan Prisma ORM. Bisnis logic terisolasi penuh dari API Route Handlers menggunakan generic Repository & Service Patterns.

## Architecture
- **Web App Server**: Next.js 15.5 fullstack (App Router)
- **Database Engine**: MySQL 8.0 running inside Docker with volume persistence
- **ORM**: Prisma 7.8.0 utilizing `prisma.config.ts` configuration rules
- **Validation**: Zod 4.x schemas for input sanitization
- **Error Handling**: Custom `AppError` exception tree with global helper wrapping

## Directory Structure (`src/server`)
- `src/server/controllers/` — Route controllers mapping HTTP params
- `src/server/services/` — Business logical rules
- `src/server/repositories/` — Direct database transactions (Prisma delegate model mapping)
- `src/server/validators/` — Global request validator schemas (Zod)
- `src/server/types/` — Data Transfer Objects (DTO)
- `src/server/guards/` — Security authorization guards
- `src/server/errors/` — Application exception classes
- `src/server/utils/` — Error and response utility handlers
- `src/server/lib/` — PrismaClient connection singleton helper

## Key Classes & Files Created
- `src/server/lib/prisma.ts` — PrismaClient singleton
- `src/server/repositories/base.repository.ts` — Generic BaseRepository class
- `src/server/services/base.service.ts` — Generic BaseService class
- `src/server/types/base.dto.ts` — PaginatedResult & BaseDTO interfaces
- `src/server/validators/base.validator.ts` — Abstract validation safe-parser
- `src/server/validators/pagination.validator.ts` — Preprocessed page/limit schema
- `src/server/validators/id.validator.ts` — UUID parameter schema
- `src/server/validators/search.validator.ts` — Sorting/searching input schema
- `src/server/errors/app-error.ts` — AppError, ValidationError, NotFoundError, UnauthorizedError, ForbiddenError, ConflictError, InternalServerError
- `src/server/utils/response.ts` — successResponse & errorResponse formatting utilities
- `src/server/utils/error-handler.ts` — Global route error handling mapping
- `src/server/guards/auth.guard.ts`, `admin.guard.ts`, `permission.guard.ts`, `feature.guard.ts` — Security gate placeholders
- `prisma.config.ts` — Prisma v7 configuration module
- `prisma/schema.prisma` — MySQL provider and initial User model
- `prisma/seed.ts` — Database seed initialization script
- `docker-compose.yml` — Added persistent MySQL container config
- `.env` & `.env.local` & `.env.example` — App configurations
- `backend-erd-v1.md` — Complete system conceptual entity relationships (Mermaid diagram)
- `backend-api-planning-v1.md` — Route paths, parameters, payloads, and validation requirements
- `backend-nextai-vol-1.md` — Full developer backend documentation guide

## Success Criteria
- ✔ Database MySQL terkonfigurasi dan persisten via Docker
- ✔ Prisma Client 7.8.0 tergenerasi dan siap digunakan
- ✔ Struktur folder server Next.js fullstack siap dikembangkan
- ✔ Generic Repository dan Service Patterns siap mewadahi modul NEXAI
- ✔ Sistem validasi global dan error handling standard siap
- ✔ ERD diagram konsep sistem dan API planning selesai
- ✔ Dokumentasi backend lengkap dan terpusat

# NEXAI OS v5.1 — Fullstack Backend Authentication & Security Domain v1.0

## Overview
Implementasi penuh sistem otentikasi (registrasi, login, logout, refresh token rotation), manajemen sesi aktif, deteksi trusted device, fondasi keamanan PIN, WebAuthn biometrik, serta integrasi Prisma 7 driver adapter menggunakan MySQL.

## Key Accomplishments
- **Database & Prisma 7 Driver Integration**: Mengintegrasikan `@prisma/adapter-mariadb` dan driver `mariadb` ke runtime Next.js dan prisma/seed.ts untuk memenuhi aturan engine runtime Prisma 7.
- **Docker stability**: Menstabilkan service MySQL dengan mem-pin database image tag ke `mysql:8.0.36` guna menghindari bug entrypoint script `bad array subscript` dari rilisan mysql:8.0 terbaru.
- **Service & Repository Design**: Menyelesaikan implementasi `UserRepository`, `SessionRepository`, `RefreshTokenRepository`, `TrustedDeviceRepository`, dan `PasswordResetTokenRepository` serta menambahkan method query custom seperti `findById` dengan auto-include roles/permissions.
- **Guard Validation**: Meningkatkan guards `auth.guard.ts` (verifikasi JWT Access Token), `admin.guard.ts` (verifikasi admin role), dan validator Zod untuk payload otentikasi.
- **API Endpoints**: Membuat Route Handlers Next.js di `/api/auth/*` dan `/api/profile/sessions/*` yang mendukung remote session invalidation/logout.

## Success Criteria
- ✔ User Register, Login, Logout, dan JWT Access Token terimplementasi
- ✔ Refresh Token Rotation & Session Management berfungsi
- ✔ Trusted Device & PIN / Biometric foundations siap
- ✔ TypeScript compilation (`npx tsc --noEmit`) clean dan Next.js production build pass
- ✔ Dokumentasi lengkap di `/docs-backend`

