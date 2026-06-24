# AppContext Production Audit — Phase 13.6 M3

## Current Size
- **Total lines**: 2,956
- **Total characters**: 120,212 (117.4 KB)
- **File**: `src/context/AppContext.tsx`

## Dead Code — 19 Functions Never Called

| Function | Lines | Type |
|----------|-------|------|
| `updateTransaction` | L1599-1606 | DEAD |
| `deleteTransaction` | L1608-1615 | DEAD |
| `updateAccount` | L1639-1646 | DEAD |
| `deleteAccount` | L1648-1655 | DEAD |
| `deleteGoal` | L1729-1736 | DEAD |
| `updateHolding` | L1747-1754 | DEAD |
| `deleteHolding` | L1756-1763 | DEAD |
| `deleteTrip` | L1778-1785 | DEAD |
| `updateProject` | L2012-2019 | DEAD |
| `deleteProject` | L2021-2028 | DEAD |
| `updateTeam` | L2194-2201 | DEAD |
| `deleteTeam` | L2203-2210 | DEAD |
| `removeTeamMember` | L2223-2234 | DEAD |
| `addFeedback` | L2236-2238 | DEAD |
| `updateSettings` | L2161-2163 | DEAD |
| `updatePrivacy` | L2165-2167 | DEAD |
| `updateLandingContent` | L1242-1244 | DEAD |
| `logCampaignCompleted` | L2456-2459 | DEAD |
| `getActiveTestimonial` | L2390-2392 | DEAD |

## Unused Provider Exports

| Method/Variable | Exposed At | Called By Consumer |
|----------------|-----------|-------------------|
| `campaignTypePriority` | L2913 | Never destructured |
| `isUserEligibleForCampaign` | L2919 | Never destructured (internal only) |

## Hardcoded Data — 31 Blocks

~640 lines of seed data (24% of file). Includes hardcoded API keys at L573-577.

## Direct Storage Dependency — 42 Calls

21 `storageService.getItem()` + 21 `storageService.setItem()` calls bypass server. All should be API calls.

## Identical if/else Branches — 13 Functions

Functions where API success and failure both execute identical state updates:
deleteDebt, deleteTransaction, deleteAccount, deleteGoal, deleteHolding, deleteTrip, deleteTask, deleteProject, deleteWishlist, deleteNotification, deleteSurveySubmission, deleteRoadmapFeature, markAllNotificationsAsRead

## Refactor Priority

| Priority | Action | Impact |
|----------|--------|--------|
| HIGHEST | Extract seed data (L70-710) | -640 lines, 24% reduction |
| HIGHEST | Abstract API+fallback helper (~40x pattern) | -400 lines |
| HIGH | Remove direct localStorage dependency (42 calls) | Fix bypass |
| HIGH | Delete dead code (19 functions) | -400 lines |
| MEDIUM | Fix `addTripExpense` missing `else` | Bug fix |
| MEDIUM | Remove hardcoded API keys (L573-577) | Security |
| MEDIUM | Simplify 13 identical if/else functions | Clarity |
| LOW | Extract time formatting helpers (~18x) | -50 lines |
| LOW | Extract activity log helper (~10x) | -80 lines |

**Estimated line savings**: 900-1,100 lines (30-37% reduction)
