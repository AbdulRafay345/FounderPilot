# Dashboard Implementation Guide

**Location:** `app/dashboard/page.tsx`

## Prerequisites
- `lib/store.tsx` exposes `tasks`, `events`, and `risks` arrays.
- The `AppProvider` is wrapping the whole app (already done).

## Steps
1. **Create Metric Cards**
   - Add a grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`) at the top of `DashboardOverview`.
   - Each card shows a count:
     * Pending Decisions (`tasks.filter(t=>t.status==='pending').length`)
     * Active Risks (`risks.filter(r=>!r.resolved).length`)
     * Chaos Events (`events.length`)
     * System Status (static "All Systems Operational" for demo).
   - Use the monochrome style: `bg-white border-gray-200 rounded-xl p-5 shadow-sm`.
2. **Insert Recharts Graph**
   - Use the `AreaChart` component already in the file to visualise `chartData`.
   - Ensure the chart is wrapped in `<ResponsiveContainer>` for responsiveness.
3. **Add Notifications Panel**
   - Pull `activeRisks = risks.filter(r => !r.resolved)`.
   - Render each risk with a thin left‑border colour (`bg-red-500`, `bg-yellow-500`, `bg-green-500`).
   - Provide a **Dismiss** button that calls `resolveRisk(risk.id)`.
   - Include a CTA button linking to `/dashboard/briefing`.
4. **Wire Up State Updates**
   - Because the component reads directly from the store, any changes made on the Briefing or Stream pages automatically reflect here.
5. **Styling**
   - Keep the same monochrome palette: black/white/gray with subtle pastel icons.
   - Add hover effects (`hover:bg-gray-50/70`).
6. **Testing**
   - Complete a task on the Briefing page and verify the Pending Decisions count decrements and the related risk disappears from the Notifications panel.
   - Trigger a new event (via the Reset button on the Stream page) and see the Chaos Events metric update.

## Verification
- All metric cards display correct live numbers.
- The chart renders without console errors and adjusts to screen size.
- Dismissing a risk updates the UI instantly.
- Navigation to the Briefing and Stream pages works via the sidebar links.

---

**Future Enhancements:** Replace the static `chartData` with real‑time data from the backend (e.g., number of events per hour). Hook into Supabase/Firebase analytics for more advanced visualisations.
