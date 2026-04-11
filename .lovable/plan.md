

# Secure App with Google-Only Authentication

## Overview
Lock down the entire app behind authentication, allowing sign-up and sign-in exclusively via Google OAuth using Lovable Cloud's managed Google auth.

## Changes

### 1. Configure Social Auth (Tool)
Use the **Configure Social Login** tool to generate the `src/integrations/lovable/` module with the `@lovable.dev/cloud-auth-js` package. This provides `lovable.auth.signInWithOAuth("google", ...)`.

### 2. Create Auth Context (`src/hooks/useAuth.tsx`)
- React context + provider that wraps the app
- Listens to `supabase.auth.onAuthStateChange` and calls `supabase.auth.getSession()` on mount
- Exposes `user`, `session`, `loading`, `signOut`
- While loading, show a full-screen spinner

### 3. Create Login Page (`src/pages/Login.tsx`)
- Full-screen dark-themed page with the DorkMaster logo/shield
- Single "Sign in with Google" button calling `lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin })`
- No email/password fields — Google only
- Matches the existing dark theme and branding

### 4. Create Protected Route Wrapper (`src/components/ProtectedRoute.tsx`)
- Reads auth state from context
- If loading: spinner
- If no user: redirect to `/login`
- If authenticated: render children

### 5. Update `src/App.tsx`
- Wrap everything in `<AuthProvider>`
- Add public route: `/login` renders `<Login />`
- Wrap `<Layout>` children in `<ProtectedRoute>`
- Keep `<DisclaimerModal>` inside the protected area (only shown after login)

### 6. Add Sign Out to Sidebar (`src/components/AppSidebar.tsx`)
- Add user avatar/email display in sidebar footer (replacing or above the "OSINT only" badge)
- Add a "Sign Out" button that calls `supabase.auth.signOut()`

### 7. Disable Email Auth (Tool)
Use `configure_auth` to disable email signups/logins so Google is the only method.

## Technical Details
- No database tables needed — no profile storage required (user object from Google OAuth contains display name and avatar)
- All existing Zustand stores remain localStorage-based and unchanged
- The `lovable.auth.signInWithOAuth` function handles the full OAuth flow via Lovable Cloud's managed credentials — no API keys needed
- Session persistence is already configured in `supabase/client.ts`

