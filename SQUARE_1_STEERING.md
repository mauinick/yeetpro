# Square 1 Branch - Steering Document

## Purpose
This branch is dedicated to **core website functionality**. Focus on making the site work, not looking pretty.

---

## Current State
- ✅ Basic HTML structure exists
- ✅ Server-side auth backend (`server/index.js`)
- ✅ 2FA authentication flow
- ❌ No login link visible on pages
- ❌ Login only accessible via direct URL
- ❌ No registration/forgot password features (by design)

---

## Requirements

### Authentication Flow
1. **Direct Access Only**
   - No "Login" button or link in navigation
   - User must type `/login` directly into address bar
   - If not authenticated, redirect to login page

2. **Login Page (`/login`)**
   - Username input field
   - Password input field
   - Submit button
   - NO "Forgot Password" link
   - NO "Register" link
   - NO "Sign In with Google" or social auth
   - After submission → 2FA prompt

3. **2FA Prompt**
   - Display TOTP code input
   - Validate against server
   - On success → redirect to dashboard
   - On failure → show error message

4. **Protected Pages**
   - Dashboard (`/dashboard`)
   - About (`/about`)
   - Any page that requires auth
   - If unauthenticated → redirect to `/login`

### Page Structure
- **Index Page (`/`)**
  - Clean, minimal landing page
  - No login button
  - Professional but simple
  - Links work (but don't reveal protected pages)

- **Login Page (`/login`)**
  - Username/password form
  - 2FA prompt after submission
  - Error handling for invalid credentials
  - Clean, centered layout
  - Professional appearance without being flashy

- **Dashboard (`/dashboard`)**
  - Protected by auth
  - Basic functionality placeholder
  - Test page for authenticated users
  - Clean layout

- **About Page (`/about`)**
  - Protected by auth
  - Simple text content
  - Test page for authenticated users
  - Clean presentation

### Technical Requirements
- Use existing `server/index.js` backend
- Leverage D1 database for user sessions
- Use Cloudflare Workers deployment
- No external dependencies beyond what's already installed
- Keep it simple and functional

---

## What NOT to Do
❌ Add graphics or icons (that's not the focus)
❌ Create registration flow
❌ Add "Forgot Password" functionality
❌ Add social login options
❌ Make the site look fancy
❌ Add complex animations or effects
❌ Use external CDNs for styling

---

## Success Criteria
- ✅ Can access `/login` directly
- ✅ Login form validates username/password
- ✅ 2FA prompt appears after login attempt
- ✅ Valid credentials + correct TOTP → dashboard
- ✅ Invalid credentials → error message
- ✅ Protected pages redirect to login if not authenticated
- ✅ No login button visible on public pages
- ✅ Site works without graphics/icons

---

## Testing Checklist
1. Visit `https://yeetpro.com` - should show landing page
2. Try to access `/dashboard` directly → should redirect to `/login`
3. Visit `/login` → see username/password form
4. Submit invalid credentials → see error
5. Submit valid credentials + correct TOTP → reach dashboard
6. Logout (if implemented) or session expires → back to login
7. No "Login" button anywhere on public pages

---

## Notes
- This is a functional branch, not a design branch
- Focus on making auth work reliably
- Keep code simple and maintainable
- Test thoroughly before merging to main
- Graphics/design can be added in future branches
