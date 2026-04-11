

# Fix Google OAuth Login

## Problem
Auth logs show `"Signups not allowed for this instance"` (HTTP 422, error code `signup_disabled`). When email auth was disabled previously, it also disabled all signups — including Google OAuth for first-time users.

## Fix

### 1. Re-enable signups via `configure_auth`
- Enable email signups (required as the base signup mechanism that Google OAuth depends on)
- Keep auto-confirm disabled for email (irrelevant since there's no email/password UI)
- This unblocks Google OAuth token exchange for new users

### 2. No code changes needed
The Login page, AuthProvider, ProtectedRoute, and `lovable.auth.signInWithOAuth("google")` implementation are all correct. This is a backend configuration issue only.

## Technical Detail
Supabase's `signup_disabled` flag blocks the `/token` endpoint's `grant_type: id_token` flow, which is what the managed Google OAuth uses to create new user accounts. Re-enabling signups fixes this without exposing any email/password signup surface (since the UI only has the Google button).

