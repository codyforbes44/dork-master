

# Public Security Audit Homepage

## Overview
Create a public-facing page at `/audit` (outside the ProtectedRoute) where unauthenticated users can submit a URL for a security-focused audit. The system runs multiple checks via an edge function, displays results, and lets users download a professionally formatted PDF report.

## Architecture

```text
User submits URL → Edge Function (security-audit) → Runs checks → Returns JSON
                                                        ↓
                                              Frontend renders results
                                                        ↓
                                              Client-side PDF generation (jsPDF)
```

## What the Audit Checks

The edge function `security-audit` will perform these passive, non-intrusive checks:

1. **HTTP Headers** — security headers (X-Frame-Options, CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
2. **SSL/TLS** — certificate validity, expiry, issuer
3. **DNS Records** — MX, TXT (SPF/DMARC/DKIM presence)
4. **Technology Detection** — server header, X-Powered-By, generator meta tags
5. **Subdomain Enumeration** — via crt.sh (reuse existing proxy logic)
6. **Open Redirect Indicators** — common redirect parameters in sitemap/links
7. **Exposed Paths** — check for common sensitive paths (robots.txt, .git/config, .env, wp-admin, etc.)
8. **Cookie Security** — HttpOnly, Secure, SameSite flags

Each check returns a severity (critical/high/medium/low/info) and recommendation.

## Changes

### 1. Edge Function: `supabase/functions/security-audit/index.ts`
- Accepts `{ url: string }` POST body
- Validates URL format
- Runs all checks in parallel (fetch headers, DNS via DoH, crt.sh, path probing)
- Returns structured JSON with findings array
- No auth required (public endpoint)
- Rate-limit awareness via response headers

### 2. New Page: `src/pages/PublicAudit.tsx`
- Full-screen dark themed page matching existing design (green primary, dark bg)
- Hero section with DorkMaster branding, tagline, URL input
- Submit triggers audit → loading state with progress indicators per check
- Results displayed as categorized cards with severity badges
- Overall security score (A-F grade)
- "Download PDF Report" button
- No sidebar, no auth required

### 3. PDF Generation: Client-side with `jsPDF` + `jspdf-autotable`
- Professional report layout: cover page, executive summary, detailed findings table, recommendations
- DorkMaster branding, timestamp, target URL
- Severity color coding
- Install: `jspdf` and `jspdf-autotable` packages

### 4. Route Update: `src/App.tsx`
- Add `/audit` route BEFORE the ProtectedRoute catch-all, alongside `/login`
- No auth wrapper needed

### 5. Login Page Link
- Add a small "Free Security Audit" link on the login page pointing to `/audit`

## Technical Details
- Edge function uses `Deno.env.get('SUPABASE_URL')` for internal crt.sh proxy calls
- DNS checks via Google DoH API (`dns.google/resolve`)
- Exposed path checks use HEAD requests with short timeouts
- PDF generated entirely client-side — no server-side PDF dependencies
- No database tables needed — audit is stateless

