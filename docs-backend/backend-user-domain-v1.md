# Backend User Domain v1.0 — NEXAI OS

## Domain Overview

User Core Data Domain adalah domain yang mengelola data inti pengguna yang sebelumnya hanya tersimpan di local storage / IndexedDB. Domain ini memigrasi data pengguna ke MySQL untuk mendukung persistance lintas perangkat.

---

## Entity Diagram

```
User (1) ──→ (1) Profile
User (1) ──→ (1) UserSettings
User (1) ──→ (1) AIConsent
User (1) ──→ (1) NotificationPreference
User (1) ──→ (1) PrivacyPreference
```

Semua relasi adalah **One-to-One** dengan `onDelete: Cascade`.

---

## Profile Flow

### Profile Entity
| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| fullName | String? | null |
| bio | String? | null |
| avatar | String? | null |
| phone | String? | null |
| dateOfBirth | DateTime? | null |
| timezone | String | "UTC" |
| language | String | "en" |
| country | String? | null |
| createdAt | DateTime | now() |
| updatedAt | DateTime | @updatedAt |

### Business Rules
- Profile dibuat otomatis saat User registrasi.
- User hanya dapat mengupdate Profile miliknya sendiri.
- `fullName` diisi dari `name` User saat registrasi.

---

## Settings Flow

### UserSettings Entity
| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| theme | String (enum) | "SYSTEM" |
| language | String | "en" |
| currency | String | "USD" |
| timezone | String | "UTC" |
| dateFormat | String | "DD/MM/YYYY" |
| firstDayOfWeek | String | "MONDAY" |
| createdAt | DateTime | now() |
| updatedAt | DateTime | @updatedAt |

### Theme Options
- LIGHT
- DARK
- SYSTEM

### Business Rules
- Settings dibuat otomatis saat User registrasi dengan nilai default.
- Theme disimpan di server (tidak hanya lokal).

---

## AIConsent Flow

### AIConsent Entity
| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| allowAI | Boolean | false |
| allowFinanceAnalysis | Boolean | false |
| allowTaskAnalysis | Boolean | false |
| allowGoalAnalysis | Boolean | false |
| allowTravelAnalysis | Boolean | false |
| allowWishlistAnalysis | Boolean | false |
| createdAt | DateTime | now() |
| updatedAt | DateTime | @updatedAt |

### Business Rules
- Semua default FALSE — AI tidak boleh membaca data tanpa consent eksplisit.
- Dibuat otomatis saat User registrasi.

---

## NotificationPreference Flow

### NotificationPreference Entity
| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| emailNotification | Boolean | true |
| pushNotification | Boolean | true |
| taskReminder | Boolean | true |
| goalReminder | Boolean | true |
| travelReminder | Boolean | true |
| wishlistReminder | Boolean | true |
| marketingNotification | Boolean | false |
| createdAt | DateTime | now() |
| updatedAt | DateTime | @updatedAt |

---

## PrivacyPreference Flow

### PrivacyPreference Entity
| Field | Type | Default |
|-------|------|---------|
| id | UUID | auto |
| userId | UUID (FK → User) | - |
| hideProfile | Boolean | false |
| allowPublicTestimonial | Boolean | true |
| allowTeamInvitations | Boolean | true |
| allowActivityTracking | Boolean | true |
| allowAnalytics | Boolean | true |
| createdAt | DateTime | now() |
| updatedAt | DateTime | @updatedAt |

### Purpose
Mendukung Trust Center — memberikan kontrol penuh kepada User atas data pribadi mereka.

---

## API Documentation

### GET /api/me
Mengambil seluruh data inti User yang login.

**Auth Required:** Yes (Bearer JWT)

**Response:**
```json
{
  "success": true,
  "message": "User core data retrieved successfully",
  "data": {
    "user": { ... },
    "profile": { ... },
    "settings": { ... },
    "aiConsent": { ... },
    "notificationPreference": { ... },
    "privacyPreference": { ... }
  }
}
```

---

### PUT /api/me
Update Profile User.

**Auth Required:** Yes (Bearer JWT)

**Request Body:**
```json
{
  "fullName": "John Doe",
  "bio": "Software Engineer",
  "avatar": "https://example.com/avatar.jpg",
  "phone": "+6281234567890",
  "dateOfBirth": "1990-01-01",
  "timezone": "Asia/Jakarta",
  "language": "id",
  "country": "ID"
}
```

**Validation (Zod):** `ProfileUpdateSchema`

---

### PUT /api/settings
Update Settings User.

**Auth Required:** Yes (Bearer JWT)

**Request Body:**
```json
{
  "theme": "DARK",
  "language": "id",
  "currency": "IDR",
  "timezone": "Asia/Jakarta",
  "dateFormat": "DD/MM/YYYY",
  "firstDayOfWeek": "MONDAY"
}
```

**Validation (Zod):** `SettingsUpdateSchema`

---

### PUT /api/privacy
Update Privacy Preferences, AI Consent, dan Notification Preferences.

**Auth Required:** Yes (Bearer JWT)

**Request Body:**
```json
{
  "aiConsent": {
    "allowAI": true,
    "allowFinanceAnalysis": true
  },
  "notificationPreference": {
    "emailNotification": true,
    "pushNotification": false
  },
  "privacyPreference": {
    "hideProfile": false,
    "allowPublicTestimonial": true
  }
}
```

**Validation (Zod):** `PrivacyUpdateSchema`

Semua sub-object bersifat optional — hanya field yang dikirim yang akan diupdate.

---

## Migration Strategy

### Data yang Pindah ke Server
| Data | Lokasi Baru |
|------|-------------|
| Profile (fullName, bio, avatar, phone) | Profile |
| Theme | UserSettings |
| Language | UserSettings |
| Currency | UserSettings |
| Timezone | UserSettings / Profile |
| AI Consent | AIConsent |
| Notification Preferences | NotificationPreference |
| Privacy Preferences | PrivacyPreference |

### Data yang Tetap Lokal
| Data | Alasan |
|------|--------|
| Travel Draft Offline | Draft bersifat sementara |
| Pomodoro Session | Session-based, tidak perlu persist |
| Focus Minutes | Local analytics |
| Cache Data | Tidak perlu diserver |

---

## File Structure

```
src/
  server/
    repositories/
      profile.repository.ts
      settings.repository.ts
      privacy.repository.ts
    services/
      profile.service.ts
      settings.service.ts
      privacy.service.ts
    validators/
      profile.validator.ts
      settings.validator.ts
      privacy.validator.ts
  app/api/
    me/route.ts          (GET, PUT)
    settings/route.ts    (PUT)
    privacy/route.ts     (PUT)
```

---

## Future Improvements
- Profile Photo Upload (MinIO / Cloudflare R2)
- Bulk Export User Data
- Account Deletion with Cascade
- Server-side Theme Sync
- Encryption at Rest untuk field sensitif
