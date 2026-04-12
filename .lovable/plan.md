

# Email Gate + Mobile-First Refactor for Public Audit

## Overview
Add an email collection step before showing audit results/PDF download, and refactor the entire PublicAudit page for mobile-first responsive design.

## Database Changes

Create an `audit_leads` table to store email submissions:

```sql
CREATE TABLE public.audit_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  url text NOT NULL,
  domain text,
  grade text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_leads ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts (public form)
CREATE POLICY "Allow anonymous inserts" ON public.audit_leads
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Only admins can read leads
CREATE POLICY "Admins can read leads" ON public.audit_leads
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
```

## UX Flow

1. User enters URL and clicks "Audit" — scan runs as before
2. When scan completes, results are **hidden behind an email gate overlay**
3. User sees the grade (blurred/teased) and a prompt: "Enter your email to view full results and download the report"
4. After email submission, the overlay lifts — full results and PDF download become available
5. Email + audit metadata are saved to `audit_leads`

## Changes to `src/pages/PublicAudit.tsx`

- Add `email` state and `emailSubmitted` boolean
- After audit completes, show an email collection card instead of results
- On email submit: insert into `audit_leads`, set `emailSubmitted = true`, reveal results
- Mobile-first refactor throughout:
  - Hero: `py-12 px-4` base, `md:py-20`; heading `text-3xl` base, `md:text-5xl`
  - Form: stack vertically on mobile (`flex-col`), side-by-side on `sm:`
  - Grade card: full-width stacked on mobile, row on `sm:`
  - Severity grid: `grid-cols-3` on mobile (with last 2 spanning), `sm:grid-cols-5`
  - Finding cards: tighter padding on mobile (`p-2`), `p-3` on `sm:`
  - Footer: smaller padding on mobile
  - Copy updated: remove "no account needed" since email is now required

## No changes to the edge function
The edge function stays as-is. Email collection is handled client-side after results return.

## Files Modified
- `src/pages/PublicAudit.tsx` — email gate + mobile-first responsive refactor

## Files Unchanged
- `supabase/functions/security-audit/index.ts`
- All other files

