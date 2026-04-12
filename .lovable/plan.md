

# Capture & Store All Audit PDFs for Admin Review

## Overview
After a user generates a PDF report, upload a copy to a storage bucket. Admins can view/download all stored reports from the Admin Dashboard.

## Changes

### 1. Create Storage Bucket (Migration)
- Create an `audit-reports` bucket (not public — admin-only access)
- RLS: allow anonymous/authenticated inserts, admin-only select

```sql
INSERT INTO storage.buckets (id, name, public) VALUES ('audit-reports', 'audit-reports', false);

CREATE POLICY "Anyone can upload audit reports"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'audit-reports');

CREATE POLICY "Admins can view audit reports"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'audit-reports' AND public.has_role(auth.uid(), 'admin'));
```

### 2. Modify `generatePDF` in `src/pages/PublicAudit.tsx`
- After `doc.save(...)`, also call `doc.output('blob')` to get the PDF as a Blob
- Upload the blob to `audit-reports/{domain}/{timestamp}.pdf` via `supabase.storage.from('audit-reports').upload(...)`
- Upload is fire-and-forget — no blocking the user experience

### 3. Add "Audit Reports" Tab to Admin Dashboard (`src/pages/AdminDashboard.tsx`)
- New tab alongside existing User Management / Recent Signups / System Info
- Lists files from the `audit-reports` bucket using `supabase.storage.from('audit-reports').list()`
- Each row shows: filename (domain), date, size, and a download button
- Download uses `supabase.storage.from('audit-reports').createSignedUrl(path, 3600)`

## Files Modified
- New migration — storage bucket + RLS policies
- `src/pages/PublicAudit.tsx` — upload PDF blob after generation
- `src/pages/AdminDashboard.tsx` — add reports tab with list/download

