# Frontend Architecture Refactor & Component Decomposition (v1.0)

This document details the refactoring of the NEXAI OS frontend architecture to improve maintainability, scalability, and code readability, while preserving **100% backward compatibility** and existing behavior.

---

## 1. Directory Structure

### Previous Structure
Previously, routing and page modules were flatly structured under the `src/app/` folder, causing directory clutter. Business logic and UI composition were highly coupled inside single, oversized `page.tsx` files (often exceeding 1,000 lines of code).

Furthermore, domain-specific components (e.g. for `admin` and `landing`) were placed in the global `src/components/` directory, violating encapsulation principles.

```text
src/app/
├── admin/
├── cash-fisik/
├── goals/
├── pengaturan/
├── tabungan/
├── tasks/
├── travel/
└── page.tsx (redirects to /landing)

src/components/
├── admin/               <-- Domain-specific components under global directory
│   ├── CMSPage.tsx
│   ├── TestimonialCenter.tsx
│   ├── CampaignManager.tsx
│   ├── FeedbackCenter.tsx
│   └── AdminProfile.tsx
└── landing/             <-- Domain-specific components under global directory
    ├── LandingNavbar.tsx
    └── InstallModal.tsx
```

### New Structure (Route Groups & Domain Encapsulation)
The App Router directory was refactored using Next.js **Route Groups** to logically isolate Marketing, User, Admin, and Authentication domains. Additionally, domain-specific components were relocated into their respective sub-directories to maintain strict encapsulation.

```text
src/
├── app/
│   ├── (admin)/
│   │   └── admin/
│   │       ├── page.tsx (lightweight router)
│   │       ├── AdminView.tsx
│   │       └── components/  <-- Decomposed admin console components relocated here
│   │           ├── CMSPage.tsx
│   │           ├── TestimonialCenter.tsx
│   │           ├── CampaignManager.tsx
│   │           ├── FeedbackCenter.tsx
│   │           ├── AdminProfile.tsx
│   │           └── ...
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   ├── unlock/
│   │   └── forgot-password/
│   │
│   ├── (marketing)/
│   │   └── landing/
│   │       ├── contact/
│   │       ├── developer/
│   │       ├── download/
│   │       ├── features/
│   │       ├── page.tsx
│   │       ├── philosophy/
│   │       └── components/  <-- Landing-specific components relocated here
│   │           ├── LandingNavbar.tsx
│   │           └── InstallModal.tsx
│   │
│   ├── (user)/
│   │   ├── cash-fisik/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── CashFisikView.tsx
│   │   │   └── components/
│   │   ├── goals/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── GoalsView.tsx
│   │   │   └── components/
│   │   ├── pengaturan/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── PengaturanView.tsx
│   │   │   └── components/
│   │   ├── tabungan/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── TabunganView.tsx
│   │   │   └── components/
│   │   ├── tasks/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── TasksView.tsx
│   │   │   └── components/
│   │   ├── travel/
│   │   │   ├── page.tsx (lightweight router)
│   │   │   ├── TravelView.tsx
│   │   │   └── components/
│   │   └── ...
│   │
│   ├── api/
│   └── layout.tsx
│
└── components/              <-- Contains only truly global, cross-domain components
    ├── AppWrapper.tsx
    ├── CampaignBanner.tsx
    ├── EngagementPopup.tsx
    ├── ErrorBoundary.tsx
    ├── ErrorTelemetry.tsx
    ├── Footer.tsx
    ├── GoalShareCard.tsx
    ├── Navbar.tsx
    ├── PWARegister.tsx
    ├── TaskShareCard.tsx
    └── TopNavbar.tsx
```

---

## 2. Component Decomposition Strategy

Oversized page entries are split into three layers:
1. **Lightweight Router (`page.tsx`)**: Only imports and renders the feature's primary view component. Client-side directives (`"use client"`) are kept at this level or the view level.
2. **View Orchestrator (`*View.tsx`)**: Coordinates state, hooks, local event handlers, and data contexts.
3. **Sub-components (`components/*`)**: Handles UI presentation, micro-animations, and isolated state for specific elements (Stats, Modals, Lists).

### View Component Architecture example:
```tsx
import FeatureView from "./FeatureView";

export default function FeaturePage() {
  return <FeatureView />;
}
```

---

## 3. Decomposed Feature Modules

### A. Admin Module (`src/app/(admin)/admin`)
- **AdminView.tsx**: Handles dashboard orchestration and views selector.
- **Components**:
  - `CMSPage.tsx`: Handles landing content editing settings dynamically.
  - `TestimonialCenter.tsx`: Moderate and approve social testimonials.
  - `CampaignManager.tsx`: Manage popups and marketing reminders for feedback surveys.
  - `FeedbackCenter.tsx`: Feedback submission results and analytics dashboards.
  - `AdminProfile.tsx`: Personal admin account data settings.
  - `AdminHeader.tsx`: Context header block.
  - `AdminSidebar.tsx`: Sidebar navigation controller.
  - `AdminStatsCard.tsx`: Display dashboard stats.
  - `AdminDashboard.tsx`: High-level metrics view.
  - `AdminUserDirectory.tsx`: Manage active users.
  - `AdminFeatureFlags.tsx`: Toggle modules dynamically.
  - `AdminSystemHealth.tsx`: Real-time system monitoring.
  - `AdminPrompts.tsx`: AI Prompt registry controller.
  - `AdminApiTest.tsx`: Sandbox panel.

### B. Marketing / Landing Module (`src/app/(marketing)/landing`)
- **components/LandingNavbar.tsx**: Navigation bar specialized for public marketing landing pages.
- **components/InstallModal.tsx**: Handles responsive device-specific PWA installation modal.

### C. Tasks Module (`src/app/(user)/tasks`)
- **TasksView.tsx**: Controls tasks layouts (Board vs List) and filters.
- **Components**:
  - `TaskStats.tsx`: Status overview cards.
  - `TaskFilters.tsx`: Category and priority query inputs.
  - `TaskCard.tsx`: Task layout display.
  - `TaskList.tsx`: Rows view of active tasks.
  - `TaskBoard.tsx`: Kanban column board.
  - `TaskForm.tsx`: Creation and modification modal.
  - `TaskEmptyState.tsx`: Fallback display.

### D. Travel Module (`src/app/(user)/travel`)
- **TravelView.tsx**: High level travel planner coordinator.
- **Components**:
  - `TripHeader.tsx`, `TripSidebar.tsx`, `StatsCards.tsx`.
  - `TripOverviewTab.tsx`, `TripBudgetTab.tsx`, `TripAgendaTab.tsx`, `TripChecklistTab.tsx`, `TripResearchTab.tsx`, `TripReviewTab.tsx`, `TripKnowledgeTab.tsx`.
  - `AddTripModal.tsx`, `AddSavingModal.tsx`, `AddExpenseModal.tsx`, `ExpenseWarningModal.tsx`, `AITransparencyModal.tsx`, `ShareModal.tsx`.
  - `KnowledgeBaseDirectory.tsx`.

### E. Settings Module (`src/app/(user)/pengaturan`)
- **PengaturanView.tsx**: General settings hub.
- **Components**:
  - `SettingsProfile.tsx`: User profile details.
  - `SettingsSecurity.tsx`: PIN/Biometric lock toggles.
  - `SettingsCurrency.tsx`: Base currency selection.
  - `SettingsNotification.tsx`: Channels subscription.
  - `SettingsPrivacy.tsx`: Local storage & AI consent preferences.
  - `SettingsTheme.tsx`: Dark/Light theme selectors.
  - `SettingsFeedback.tsx`: Survey & Feedback form.

### F. Cash Fisik Module (`src/app/(user)/cash-fisik`)
- **CashFisikView.tsx**: Main physical cash dashboard container.
- **Components**:
  - `CashStatsCards.tsx`: Displays total cash balance and accounts breakdown.
  - `CashTransactionList.tsx`: Shows historical ledger lists.
  - `CashForm.tsx`: Modal drawers for adding, withdrawing, and transferring physical balances.
  - `CashEmptyState.tsx`: Fallback message block.

### G. Tabungan Module (`src/app/(user)/tabungan`)
- **TabunganView.tsx**: Digital savings coordinator.
- **Components**:
  - `SavingsStatsCards.tsx`: Total balance, progress target bar, and digital savings cards.
  - `SavingsTransactionList.tsx`: Ledger log for savings accounts.
  - `SavingsForm.tsx`: Modal drawers for depositing, withdrawing, or transferring savings to investment assets.
  - `SavingsEmptyState.tsx`: Fallback empty indicators.

---

## 4. Key Improvements & Benefits
1. **Low Coupling**: Page entries do not dictate layout rendering, minimizing layout-shifting and page-level compilation time.
2. **Reusability**: Shared styling elements, alerts, and formatting variables are imported from modular libs (like `formatter.ts`) instead of being redefined inside components.
3. **Encapsulation**: Moving domain-specific pages and components out of global scopes ensures developers don't mistakenly cross-import admin modules into user contexts, reinforcing strict security boundaries.
4. **Scalability**: New features can follow this modular blueprint without inflating file size.
5. **Faster Debugging**: Exceptions are localized to specific component boundaries.

---

## 5. Remaining Technical Debt
The remaining user-facing modules under `src/app/(user)/` (e.g., `wishlist`, `finance`, `investasi`, `activity`, `kondangan`, `kenangan`, `harga-pertemanan`) currently run on classic monolithic page views. These can be migrated in future iterations using the same standard decomposition pattern.

---

## 6. Global Shared Components (`src/components/`)
The components residing directly in the root of `src/components/` are **Cross-Domain Shared/Public components**. They do not have a single "owner" (such as only user or only admin) because they are designed to be shared and executed across all domains (Marketing/Landing, User Workspace, Admin Console, and Public Sharing routes):

1. **`AppWrapper.tsx`**: The **Global Layout Shell**. It wraps the entire application within `src/app/layout.tsx`. It coordinates authorization checks, PIN verification, layout borders, biometric lockouts, and conditional rendering of navigation elements.
2. **`Navbar.tsx` & `TopNavbar.tsx`**: The **Universal Navigation Bars**. These are shared dynamically between the **User Workspace** and the **Admin Console**. It switches options (e.g. displaying "Admin Console" controls) depending on whether the logged-in user is an administrator.
3. **`PWARegister.tsx`**: The **PWA Service Worker Bootstrapper**. Registered globally inside `AppWrapper` to handle progressive web app installation and service worker lifecycle updates.
4. **`ErrorBoundary.tsx` & `ErrorTelemetry.tsx`**: The **Universal Error Shield**. Used to wrap the app layout to catch rendering exceptions and report telemetry logs back to the admin telemetry dashboard.
5. **`Footer.tsx`**: The **Universal Footer Layout**. Rendered across all primary user views, landing pages, and administrative views.
6. **`CampaignBanner.tsx` & `EngagementPopup.tsx`**: The **Engagement Engine components**. Managed centrally by `AppWrapper` to display active feedback campaigns, surveys, and testimonials popups to users on appropriate pages.
7. **`GoalShareCard.tsx` & `TaskShareCard.tsx`**: The **Shared Card Renderers**. Used both in the private user dashboards (`GoalsView.tsx`, `TasksView.tsx`) and the public share pages (such as `/share/goal/[id]`) that are open to anonymous guests.

