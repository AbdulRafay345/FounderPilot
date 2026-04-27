# Chaos Stream Implementation Guide

**Location:** `app/dashboard/stream/page.tsx`

## Prerequisites
- `lib/store.tsx` must expose an `events` array.
- Webhook endpoints (GitHub, Stripe, Gmail) are ready (or you can use the mock data provided in `initialEvents`).

## Steps
1. **Create API Routes**
   - `app/api/webhooks/github/route.ts`
   - `app/api/webhooks/stripe/route.ts`
   - Each route should verify the signature and push a new event object into the `events` table (Supabase/Firebase) or update `localStorage` for the demo.
2. **Update Store**
   - Add a function `addEvent(event: Event)` in `lib/store.tsx` that updates the `events` state and syncs to `localStorage`.
3. **Consume Events in UI**
   - In `app/dashboard/stream/page.tsx`, replace the static `events.map` with the `events` from the store (`const { events } = useAppStore()`).
4. **Styling**
   - Follow the monochrome design: `bg-white border-gray-200 rounded-lg p-5`.
   - Icons use the pastel background mapping defined in `colorMap`.
5. **Testing**
   - Trigger a webhook (use `curl -X POST ...`) and ensure the new event shows up instantly.

## Verification
- The stream updates in real time without a page reload.
- The `Reset Demo` button in the top‑right clears all events and restores the initial mock data.

---

**Note:** When you later switch to a real DB, replace the `addEvent` implementation with a call to `supabase.from('events').insert(event)` or the Firebase equivalent.
