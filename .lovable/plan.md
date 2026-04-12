

# Fix: Allow bare domain input (e.g. `example.com`)

## Problem
The input field uses `type="url"`, which triggers HTML5 URL validation requiring a protocol prefix (`https://`). Users typing `example.com` get a browser validation error and can't submit the form.

The backend already handles normalization correctly (strips protocol, prepends `https://`), so this is purely a client-side issue.

## Fix — `src/pages/PublicAudit.tsx`

Change the input from `type="url"` to `type="text"` while keeping `inputMode="url"` for mobile keyboard hints:

```tsx
// Before
<Input type="url" inputMode="url" ...

// After  
<Input type="text" inputMode="url" ...
```

Single line change, no other files affected.

