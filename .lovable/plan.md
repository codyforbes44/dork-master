

# Make /audit the Landing Page

## Change
Update `src/App.tsx` to render `PublicAudit` at `/` instead of `/audit`, and redirect `/audit` to `/` for any existing links.

### Details
- Move the `<Route path="/audit" element={<PublicAudit />} />` to `<Route path="/" element={<PublicAudit />} />`
- Move the authenticated app routes under a prefix like `/app` or keep them as-is but shift the index route
- Update the login page "Free Security Audit" link from `/audit` to `/`
- Update the PublicAudit "Sign In" link to still point to `/login`
- The protected routes (dashboard, dorks, etc.) keep their current paths — the catch-all `*` ProtectedRoute block handles them
- Change the protected index route from `/` to `/dashboard` so it doesn't conflict

### Files Modified
- `src/App.tsx` — route restructuring
- `src/pages/Login.tsx` — update audit link href
- `src/pages/PublicAudit.tsx` — no changes needed (Sign In link already points to `/login`)
- `src/components/AppSidebar.tsx` — update Home nav link from `/` to `/dashboard`

