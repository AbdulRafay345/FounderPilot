# Risk Radar Implementation Guide

**Location:** `app/dashboard/page.tsx` (notifications panel)

## Prerequisites
- `lib/store.tsx` must expose a `risks` array.
- The `resolveRisk` function should be available in the store.

## Steps
1. **Define Risk Types**
   - Each risk must have `id`, `level` (`critical`|`warning`|`ok`), `title`, `description`, and `resolved` boolean.
2. **Populate Initial Risks**
   - Add starter risks in `initialRisks` inside `lib/store.tsx` (already present) or load them from a DB.
3. **Render Risks**
   - In `app/dashboard/page.tsx` (the new Dashboard Overview), map over `activeRisks = risks.filter(r => !r.resolved)`.
   - Use a thin colored left border (`bg-red-500`, `bg-yellow-500`, `bg-green-500`) to indicate the level.
   - Show an icon (`AlertCircle`, `Clock`, `CheckCircle2`) based on the level.
   - Include a **Dismiss** button that calls `resolveRisk(risk.id)` on click.
4. **Link to Tasks**
   - In `lib/store.tsx` map certain risk IDs to task IDs. When `completeTask` runs, also call `resolveRisk` for the linked risk (already done for demo tasks).
5. **Styling**
   - Keep the monochrome look: container `bg-white border-gray-200 rounded-xl shadow-sm`, each risk item `bg-gray-50 border border-gray-100 p-3 rounded-lg`.
   - Hover effect: `hover:bg-gray-50/70`.
6. **Persist State**
   - The store syncs `risks` to `localStorage`. When moving to a real backend, replace the `setRisks` calls with DB writes.

## Verification
- Active risks appear in the right‑hand panel of the Dashboard Overview.
- Clicking **Dismiss** instantly removes the risk and updates the UI without a reload.
- Completing a related task also removes its linked risk automatically.

---

**Future Work:** Add automatic risk generation based on incoming events (e.g., a Stripe alert > $500 triggers a critical cost risk). This will be handled in the backend by Groq inference.
