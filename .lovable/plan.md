

# Log All Audit URL Submissions

## Change
Insert a record into `audit_leads` every time a user submits a URL for scanning — not just when they download the PDF. Since the email column is required and we removed the email gate, we need to make `email` nullable.

## Database Migration
Make the `email` column nullable so we can log URL-only submissions:

```sql
ALTER TABLE public.audit_leads ALTER COLUMN email DROP NOT NULL;
```

## Code Change — `src/pages/PublicAudit.tsx`
In `handleSubmit`, after a successful scan result is received, fire-and-forget an insert into `audit_leads` with the URL, domain, and grade (email left null):

```typescript
// After setResult(data)
supabase.from('audit_leads').insert({
  email: null,
  url: url.trim(),
  domain: data.domain,
  grade: data.grade,
});
```

## Files Modified
- New migration — make `email` nullable
- `src/pages/PublicAudit.tsx` — add insert after successful scan

