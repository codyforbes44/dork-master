

# Audit Accuracy Fix and Mobile-First Refactor

## Problem 1: Inaccurate Subdomain Results
The `checkSubdomains` function in `security-audit/index.ts` includes email addresses from certificate transparency logs (e.g., `admin@google.com`) as subdomains. The filter only checks `clean.endsWith(domain)` but does not exclude entries containing `@`.

**Fix**: Add a check to skip entries containing `@` in the subdomain parsing loop.

## Problem 2: Exposed Paths False Positives
The `checkExposedPaths` function uses `HEAD` requests with `redirect: 'follow'`. Many servers redirect unknown paths to a homepage or login page, returning HTTP 200 — causing false positives (e.g., reporting `.git/config` as "exposed" when it actually redirected to `/`). 

**Fix**: After the fetch, compare the final URL against the requested URL. If the response redirected away from the original path, skip the finding. Also check `content-length` and `content-type` for sanity (e.g., a `.sql` file returning HTML is likely a redirect/error page).

## Problem 3: Grade Scoring Can Go Negative
The grade calculation subtracts points without a floor, so a site with many findings could theoretically go well below 0. Not a major issue but worth clamping.

**Fix**: Clamp score to `Math.max(0, score)` before grading.

## Problem 4: Mobile-First UX Refactors

### PublicAudit.tsx
- Already reasonably responsive. Minor tweaks: ensure the severity summary grid works on very small screens (2 cols on `<375px`), and add horizontal scroll wrapper to findings for long text.

### AuditLeadsTab.tsx (Admin)
- Filter bar: stack filters vertically on mobile instead of wrapping awkwardly. Use full-width inputs on small screens.
- Table: wrap in a horizontal scroll container for mobile. Reduce column widths, truncate long URLs more aggressively on small screens.
- Date pickers: use smaller width on mobile.

### AdminDashboard.tsx
- Tab list: make horizontally scrollable on mobile so tabs don't wrap oddly.
- Tables in User Management and Reports tabs: wrap in horizontal scroll containers.

## Files Modified
1. `supabase/functions/security-audit/index.ts` — fix subdomain email filtering, exposed paths false positives, grade floor
2. `src/pages/PublicAudit.tsx` — minor mobile layout tweaks
3. `src/components/admin/AuditLeadsTab.tsx` — mobile-first filter layout, scrollable table
4. `src/pages/AdminDashboard.tsx` — scrollable tabs and tables on mobile

