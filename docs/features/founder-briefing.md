# Founder AI Briefing & Auto Follow-up Agent

**Location**: `app/dashboard/briefing/page.tsx`

## Overview
This is the core "Decision Engine" interface. It distills the Chaos Stream into a prioritized list of exactly 5 things the founder MUST do today.

## Features
- **Prioritized List**: Displays a numbered list of tasks sorted by urgency.
- **Auto Follow-up Agent**: Tasks (like investor or customer replies) feature a pre-generated "Draft" response.
- **1-Click Execution**: Buttons allow the founder to immediately execute the task (e.g., "1-Click Send").
- **State Integration**: Clicking "1-Click Send" calls `completeTask(id)` from `lib/store.tsx`, moving it to the "Completed Decisions" bucket and automatically resolving associated risks.

## Data Structure
Tasks are stored in `AppStore` and persisted in `localStorage`.
A Task consists of:
- `id`: Unique identifier
- `title`: Actionable verb-driven title (e.g., "Reply to Sarah")
- `description`: Context why it matters today
- `draft`: (Optional) Pre-written AI draft text
- `status`: `pending` or `completed`
- `type`: Category (`email`, `rollback`, `pause`, `followup`)

## UI Guidelines
- Clean, numbered lists with `bg-black text-white rounded-full` step indicators.
- Drafts are shown in a subtle `bg-gray-50` box with italic serif text to differentiate AI-generated content.
- Primary action buttons are solid black with a Lucide icon (e.g., `ArrowRight`).
