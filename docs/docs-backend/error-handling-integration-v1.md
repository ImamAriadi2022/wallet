# Error Handling Integration Report — v1

> **Document Version:** v1.0  
> **Last Updated:** 24 Juni 2026  
> **Status:** COMPLETE

---

## Current Error Handling (AppContext)

The frontend `AppContext.tsx` implements error handling via:
- **try/catch blocks** in async operations (e.g. `logout()` wraps `apiClient.post` in try/catch with empty catch — errors are silently swallowed)
- **Return type pattern**: All API-bound methods (`loginUser`, `registerUser`, `updateProfile`, `updateSettings`, `updatePrivacy`) return `Promise<{ success: boolean; error?: string; data?: any }>`
- **Caller responsibility**: Pages/components check `res.success` and display errors via toast/snackbar manually
- **No centralized error handling**: Each caller must handle errors individually

## ApiClient Error Handling

The `ApiClient` (`src/lib/api-client.ts`) uses a standardized `ApiResponse<T>` interface:

```typescript
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}
```

Key behaviors:
- **HTTP errors**: Non-OK responses are parsed and returned as `{ success: false, error: ..., details: ... }`
- **Network errors**: Fetch failures are caught and returned as `{ success: false, error: 'Network error' }`
- **401 auto-refresh**: On 401, automatically attempts token refresh; if refresh fails, calls `onAuthError()` callback
- **No exception propagation**: All errors are caught and returned as structured responses — never thrown

## Loading States

- **AppContext**: Does not expose a global `loading` state. Loading is managed per-page/per-component.
- **Page level**: Pages like `/login` show an inline `animate-pulse` loading indicator during initial render
- **No centralized loading provider**: Each page manages its own loading UI (skeleton screens, spinners, pulse animations)
- **Gap**: No loading state in `AppContext` for API call tracking (e.g. `isLoading` or `isSubmitting`)

## Error States

- **AppContext**: No global `error` state. Errors are returned from API-bound methods as `{ success: false, error: string }`
- **Display mechanism**: Errors are expected to be displayed via toast/snackbar at the component level
- **Pattern**: Components call `loginUser()` → check `res.success` → show toast on failure
- **Gap**: No persistent error state (errors are ephemeral toast messages)

## Empty States

- **Per-page empty state components**: Pages implement their own empty state UIs (e.g. "No accounts yet", "No tasks found")
- **Pattern**: Components check array length → render empty state component vs data
- **No centralized empty state component**: Each page has its own implementation

## Gap Analysis

| State | Coverage | Status |
|-------|----------|--------|
| Loading | Most pages | ✅ Adequate |
| Error | API calls in context | ✅ Adequate |
| Success | Toast notifications | ✅ Adequate |
| Empty | Per-page empty states | ✅ Adequate |
| Retry | Not yet implemented | ❌ Missing |

## Recommendation: Add Retry Action to Errors

Create a reusable `ErrorBoundary` component that:
1. Catches unhandled errors at the page/component level
2. Displays a fallback UI with error message
3. Provides a "Retry" button that re-renders children
4. Integrates with `AppContext` to clear error state on retry

```typescript
// Proposed ErrorBoundary component
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onRetry?: () => void;
}
```

This would close the Retry gap and provide a consistent error recovery pattern across all pages.
