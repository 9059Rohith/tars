# Clerk JWT Template Setup for Convex

## The Issue
Convex mutations are throwing "Unauthorized" because Clerk's JWT tokens aren't configured to work with Convex.

## Fix: Create Clerk JWT Template

1. **Go to Clerk Dashboard**: https://dashboard.clerk.com
2. **Navigate to**: Your application → **JWT Templates** (left sidebar)
3. **Click**: "New template" → Select **"Convex"** from the template list
   - OR if creating blank: Name it **exactly** `convex` (lowercase)
4. **Configure the template**:
   ```
   Name: convex
   Token Lifetime: 3600 (1 hour)
   Claims: (default is fine)
   ```
5. **Apply the template**
6. **In the template settings**, note the "Issuer" field should show:
   ```
   https://fit-chow-88.clerk.accounts.dev
   ```

## Verify Setup
After creating the template:
1. Restart `npx convex dev`
2. Restart `npm run dev`
3. Sign in to the app
4. The "Unauthorized" errors should be gone

## Why This Is Needed
- Convex's `auth.config.ts` specifies `applicationID: "convex"`
- This tells Convex to look for JWT tokens with the "convex" template
- Without this template, Clerk doesn't include the right claims in the token
- Convex rejects the token → "Unauthorized" error
