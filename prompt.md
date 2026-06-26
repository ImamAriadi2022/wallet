# Phase 16 — Next.js App Router Architecture Refactor & Component Decomposition

## Objective

Refactor the entire frontend architecture into a scalable, maintainable, enterprise-grade structure while preserving **100% existing functionality**.

This phase focuses on architectural improvements only.

No feature behavior may change.

The application must produce the exact same output before and after refactoring.

---

# Primary Goals

1. Refactor the App Router directory structure using Next.js Route Groups.
2. Separate Marketing, User, and Admin modules into independent application domains.
3. Decompose oversized `page.tsx` files into reusable components.
4. Reduce coupling.
5. Improve readability.
6. Improve maintainability.
7. Improve scalability.
8. Standardize folder conventions across the project.
9. Prepare the project for future feature growth.

---

# Critical Rules

## DO NOT

* Do NOT change application behavior.
* Do NOT modify business logic.
* Do NOT modify Prisma.
* Do NOT modify database schema.
* Do NOT modify API contracts.
* Do NOT modify Zod validators.
* Do NOT modify backend architecture.
* Do NOT rename API endpoints.
* Do NOT change URL paths.
* Do NOT change authentication flow.
* Do NOT change permissions.
* Do NOT introduce breaking changes.
* Do NOT remove existing functionality.
* Do NOT delete pages.
* Do NOT build Docker.
* Do NOT execute Docker Compose.
* Do NOT run production builds.
* Do NOT modify GitHub Actions.

Only refactor frontend architecture and folder organization.

---

# Phase 1 — App Router Restructuring

Refactor `src/app` using Route Groups.

Current application should become:

```text
src/
└── app/
    ├── (marketing)/
    │   ├── page.tsx
    │   ├── about/
    │   ├── pricing/
    │   ├── docs/
    │   ├── download/
    │   └── contact/
    │
    ├── (user)/
    │   ├── dashboard/
    │   ├── finance/
    │   ├── accounts/
    │   ├── billing/
    │   ├── budgets/
    │   ├── savings/
    │   ├── goals/
    │   ├── investments/
    │   ├── debts/
    │   ├── receivables/
    │   ├── wallet/
    │   ├── reports/
    │   ├── profile/
    │   ├── settings/
    │   └── notifications/
    │
    ├── (admin)/
    │   ├── dashboard/
    │   ├── users/
    │   ├── roles/
    │   ├── permissions/
    │   ├── campaigns/
    │   ├── analytics/
    │   └── settings/
    │
    ├── api/
    └── layout.tsx
```

Use Route Groups only.

Do not change public URLs.

---

# Phase 2 — Component Decomposition

Large page files are prohibited.

Every feature should follow this architecture.

Example:

```text
billing/
│
├── page.tsx
├── BillingView.tsx
├── hooks/
├── services/
├── utils/
├── constants/
├── types/
└── components/
    ├── BillingHeader.tsx
    ├── BillingTable.tsx
    ├── BillingSummary.tsx
    ├── BillingFilters.tsx
    ├── BillingForm.tsx
    ├── BillingChart.tsx
    ├── BillingEmpty.tsx
    ├── BillingLoading.tsx
    └── BillingDialogs.tsx
```

---

# page.tsx Rules

Every `page.tsx` must become extremely small.

Example:

```tsx
import BillingView from "./BillingView";

export default function BillingPage() {
    return <BillingView />;
}
```

No business logic should remain inside `page.tsx`.

---

# View Layer

Create one View component per feature.

Examples:

```
FinanceView.tsx
AccountsView.tsx
BudgetView.tsx
WalletView.tsx
DashboardView.tsx
```

The View component becomes the feature entry point.

Responsibilities:

* compose UI
* manage local state
* orchestrate hooks
* call feature services

---

# Component Rules

Split every major UI element into independent components.

Examples:

Tables

Forms

Cards

Charts

Dialogs

Modals

Toolbars

Filters

Headers

Pagination

Statistics

Empty States

Loading States

Action Buttons

Side Panels

Tabs

Never leave 1000+ line JSX inside one file.

---

# Hooks

Move reusable logic into hooks.

Examples:

```
hooks/
    useBilling.ts
    useFinance.ts
    useDashboard.ts
    useWallet.ts
```

Hooks should contain:

* fetching
* pagination
* filters
* sorting
* mutations
* derived state

---

# Services

Feature-specific API calls should be isolated.

```
services/
    billing.service.ts
```

Components should never call fetch directly.

---

# Types

Create feature-local types.

```
types/
```

Avoid duplicated interfaces.

---

# Constants

Move all constants into:

```
constants/
```

Examples:

* table columns
* default filters
* default values
* menu items

---

# Utilities

Move helper functions into:

```
utils/
```

Avoid utility functions inside React components.

---

# Import Cleanup

Replace deep relative imports when possible.

Avoid:

```
../../../../components
```

Prefer project aliases.

---

# Component Quality

Each component should have a single responsibility.

Avoid giant components.

Keep component complexity low.

---

# Code Quality

Reduce:

* duplicated JSX
* duplicated hooks
* duplicated utility functions
* duplicated constants

Extract reusable UI whenever appropriate.

---

# Naming Convention

Use PascalCase.

Examples:

```
DashboardView.tsx
FinanceTable.tsx
AccountDialog.tsx
WalletCard.tsx
GoalProgress.tsx
```

Avoid generic names like:

```
Component.tsx
Data.tsx
Index.tsx
```

---

# Folder Consistency

Every feature should have a consistent internal architecture.

Do not create different folder structures between modules.

---

# Routing Compatibility

Maintain complete backward compatibility.

Existing URLs must continue working.

No route should break.

---

# Documentation

Generate documentation:

```
docs-frontend/
```

Create:

```
frontend-architecture-refactor-v1.md
```

Document:

* previous structure
* new structure
* Route Groups
* folder hierarchy
* decomposition strategy
* component responsibilities
* hooks created
* services extracted
* reusable components introduced
* architectural improvements
* remaining technical debt
* migration summary

---

# Completion Criteria

The phase is complete only when:

* All features are organized using Route Groups.
* Marketing, User, and Admin are fully separated.
* Every oversized `page.tsx` has been decomposed.
* Every `page.tsx` is a lightweight routing entry.
* Feature views are isolated.
* Components follow single responsibility.
* Hooks, services, constants, types, and utilities are properly organized.
* No business logic remains inside `page.tsx`.
* No functionality changes.
* No routing changes.
* No API changes.
* No Prisma changes.
* No database changes.
* No Docker build executed.
* No production build executed.
* Complete documentation has been generated.
