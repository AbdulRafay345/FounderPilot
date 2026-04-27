# Founder Briefing Implementation Guide

**Location:** `app/dashboard/briefing/page.tsx`

## Prerequisites
- `lib/store.tsx` must expose a `tasks` array with the full Task schema.
- The context provider (`AppProvider`) should already be wrapping the app.

## Steps
1. **Define Task Types**
   - Ensure each task includes `id`, `title`, `description`, optional `draft`, `status` (`pending`|`completed`), and `type` (`email`, `rollback`, `pause`, `followup`).
2. **Populate Initial Tasks**
   - Add a starter list in `initialTasks` inside `lib/store.tsx` (already present) or fetch from your DB.
3. **Create UI**
   - In `app/dashboard/briefing/page.tsx` map over `pendingTasks` and `completedTasks`.
   - Use the numbered black circle indicator, show the draft in a gray box, and add the **1‑Click Send** button.
   - Wire the button to `completeTask(task.id)` from the store.
4. **Auto‑Resolve Linked Risks**
   - In `completeTask` (store) map task IDs to risk IDs (e.g., `t1` → `r2`).
   - Call `resolveRisk` to dismiss the associated risk.
5. **Styling**
   - Follow the monochrome design: `bg-white border-gray-200 rounded-xl` for the container, `bg-black text-white rounded-full` for step numbers, and `bg-gray-50` for drafts.
6. **Persist State**
   - The store already syncs `tasks` to `localStorage`. When you switch to a real backend, replace the `setTasks` calls with DB updates.

## Verification
- Clicking **1‑Click Send** moves the task to the *Completed Decisions* section, updates the count, and the related risk disappears from the Risk Radar panel.
- Refreshing the page retains the completed state (thanks to `localStorage`).

---

**Future Work:** Connect the *Auto Follow‑up Agent* to the Whisper API so users can dictate a response that gets saved as the task's `draft` field.
