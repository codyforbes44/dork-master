

# Admin System and Dashboard

## Overview
Create a role-based admin system, assign `codyforbes@gmail.com` as admin, and build an Admin Dashboard with user management, auth logs overview, and app statistics.

## Database Changes (Migration)

1. **Create `app_role` enum**: `admin`, `moderator`, `user`
2. **Create `user_roles` table** with RLS:
   - `id uuid PK`, `user_id uuid FK auth.users`, `role app_role`, unique constraint on `(user_id, role)`
   - RLS: admins can read all rows; users can read their own
3. **Create `has_role` security definer function** to check roles without RLS recursion
4. **Insert admin role** for user `084f0685-d9a8-42f7-b402-745d76b16d2d` (codyforbes@gmail.com)

## Frontend Changes

### `src/hooks/useAdmin.ts`
- Hook that queries `user_roles` table using `has_role` function or direct query
- Returns `isAdmin`, `loading`
- Caches result for the session

### `src/pages/AdminDashboard.tsx`
Admin-only page with tabs/sections:

- **User Management** — list all users from `auth.users` via an edge function (since client can't query `auth.users`), view roles, assign/remove roles
- **App Statistics** — total users, signups over time, active sessions
- **System Info** — app version, environment status

### `src/components/AdminRoute.tsx`
- Wraps `ProtectedRoute` with additional admin role check
- Redirects non-admins to `/` with a toast

### `supabase/functions/admin-users/index.ts`
- Edge function that uses the service role key to list users from `auth.admin.listUsers()`
- Validates the calling user is an admin via `has_role` before returning data
- Supports actions: list users, delete user, update user metadata

### Route & Navigation Updates
- **`src/App.tsx`**: Add `/admin` route wrapped in `AdminRoute`
- **`src/components/AppSidebar.tsx`**: Conditionally show "Admin" nav item (with shield icon) only for admin users

## Technical Details
- User ID for codyforbes@gmail.com: `084f0685-d9a8-42f7-b402-745d76b16d2d`
- The `has_role` function uses `SECURITY DEFINER` to bypass RLS and prevent recursive policy checks
- Edge function uses `SUPABASE_SERVICE_ROLE_KEY` (already configured) for admin API access
- No changes to existing color scheme, routing structure, or Zustand stores

