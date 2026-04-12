

# Remove Email Gate from Landing Page

## Change
Strip the email collection requirement from `src/pages/PublicAudit.tsx` so all users can immediately view audit results and download the PDF after scanning.

## What's removed
- `email`, `emailSubmitted`, `emailLoading`, `emailError` state variables
- The email gate card (blurred grade + email form)
- The `handleEmailSubmit` function and `audit_leads` insert logic
- The `Mail` icon import

## What stays
- URL submission and scan flow — unchanged
- Results display — shown immediately after scan completes (no gate)
- PDF download button — available immediately with results
- Mobile-first responsive layout — unchanged

## Files Modified
- `src/pages/PublicAudit.tsx` — remove email gate, show results directly after scan

## Files Unchanged
- Database table `audit_leads` stays (can be used later)
- Edge function, routes, all other files

