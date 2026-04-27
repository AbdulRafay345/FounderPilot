# Chaos Stream

**Location**: `app/dashboard/stream/page.tsx`

## Overview
The Chaos Stream is the ingestion layer of the FounderPilot. It simulates the raw, unfiltered firehose of events that a founder experiences daily.

## Data Structure
Events are currently managed in `lib/store.tsx` using `localStorage` for demo persistence.
An Event consists of:
- `id`: Unique identifier
- `source`: The integration (stripe, gmail, github, etc.)
- `icon`: The Lucide icon string
- `title`: Short summary (e.g. "Stripe Alert")
- `time`: Timestamp string
- `description`: Detailed log
- `type`: Category (`alert`, `warning`, `error`, `success`)

## UI Guidelines
- Displayed as a vertical feed.
- Uses strict monochrome cards (`bg-white border-gray-200`).
- Icons use subtle pastel backgrounds based on `type` (e.g., `bg-red-50 text-red-600`).
- The page includes a "Reset Demo" button to clear local storage and reset the stream to its initial state.

## Future Implementation
- Connect to real Webhooks via Next.js API routes (`app/api/webhooks/`).
- Stream real-time data using Server-Sent Events (SSE) or WebSockets.
