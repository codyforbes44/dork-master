

# DORKS.ME — Audit Accuracy + Mobile-First Refactor

## Overview
Six fixes across 4 files: improve audit grading accuracy with dual-fetch headers and value validation, update scoring weights, and overhaul the PublicAudit page with feature preview cards, animated grade display, collapsible findings, example domain pills, and full mobile-first responsive treatment across all admin pages.

## File 1: `supabase/functions/security-audit/index.ts`

### FIX 1 — Dual-fetch header check
Replace `checkHeaders()` single fetch with two fetches:
- Fetch 1: `redirect: 'manual'` with browser-like User-Agent to capture initial response (where HSTS lives)
- Fetch 2: `redirect: 'follow'` to capture final destination headers
- Merge both header maps; a header is "present" if found in either response
- Normalize input URL: strip protocol, always use `https://`

### FIX 2 — Updated grade scoring
Replace `calculateGrade()` deductions:
- `info=0, low=-3, medium=-8, high=-15, critical=-30`
- Clamp with `Math.max(0, score)`
- Return `{ grade, score }` object instead of just a string
- Thresholds unchanged: A≥90, B≥80, C≥65, D≥50, F<50

### FIX 3 — Header value validation
After checking presence, validate header values:
- `strict-transport-security`: must contain `max-age=` with number > 0
- `content-security-policy`: must contain at least one directive keyword (`default-src`, `script-src`, etc.)
- `x-frame-options`: must be `DENY` or `SAMEORIGIN`
- `x-content-type-options`: must be `nosniff`
- `referrer-policy`: must be a recognized keyword (no-referrer, strict-origin-when-cross-origin, etc.)

Invalid values get a `medium` severity "misconfigured" finding instead of `info`.

### Response shape change
Return `{ url, domain, grade, score, findings, timestamp }` — adds numeric `score`.

## File 2: `src/pages/PublicAudit.tsx`

### FIX 4a — URL input form
- `flex-col` on mobile, `flex-row` on `sm+`
- Input attributes: `type="url"`, `inputMode="url"`, `autoComplete="url"`, `autoCapitalize="none"`, `spellCheck={false}`
- Loading spinner icon in button while audit runs (replace text with `Loader2` spinner)

### FIX 4b — Feature preview cards (pre-result state)
Three cards shown before any result, hidden after result loads:
1. Shield icon | "Header Security" | description
2. Lock icon | "SSL & Cookies" | description  
3. Search icon | "Subdomain Discovery" | description

Neutral border, rounded corners, no colored icon circles. 1-col mobile, 3-col `md+`.

### FIX 4c — Grade badge redesign
- Large circle with color-coded background (A=green, B=emerald, C=amber, D=orange, F=red)
- Letter grade centered inside
- Numeric score "82/100" below with count-up animation (0→score over 300ms using `useEffect` + `requestAnimationFrame`)
- Color-coded `<Progress>` bar below the score

### FIX 4d — Collapsible finding cards
- Severity badge + title on same line
- Recommendation collapsed by default on mobile, expanded on `md+`
- Chevron toggle with `Collapsible` component for smooth transition
- Use `useIsMobile()` hook to determine default open state

### FIX 4e — Footer text update
"Dorks.me — Passive, non-intrusive security assessment. For authorized and educational use only."

### FIX 4f — Example domain pills
Below feature cards in empty state: `google.com · github.com · cloudflare.com · stripe.com`
- Styled as small `ghost`/`outline` pill buttons
- Click auto-populates the URL input

### Update `AuditResult` interface
Add `score: number` field to match new API response.

## File 3: `src/components/admin/AuditLeadsTab.tsx`

### FIX 5 — Responsive layout
- Already mostly done from previous refactor. Minor tweaks:
  - URL column `max-w-[180px]` with truncate (already present)
  - Verify `hidden sm:table-cell` on email column (already present)
  - Confirm filter stacking works on mobile (already implemented)

## File 4: `src/pages/AdminDashboard.tsx`

### FIX 5 — Responsive layout
- KPI cards: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` (currently `grid-cols-1 md:grid-cols-3`)
- Tab bar: already has `overflow-x-auto` wrapper — add `scrollbar-none` class
- Tables: already wrapped in `overflow-x-auto` — no changes needed

## FIX 6 — Accessibility (across all UI files)

- All icon-only buttons: add `aria-label`
- Audit result container: `role="status"` `aria-live="polite"`
- URL input: `aria-label="Enter domain to audit"`
- Interactive elements: ensure min 44×44px touch targets via `min-h-[44px] min-w-[44px]`

## Deployment
- Deploy updated `security-audit` edge function after code changes
- Test with `curl_edge_functions` against google.com to verify dual-fetch produces correct HSTS detection and updated score format

