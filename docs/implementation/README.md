# Implementation Guide

This folder contains step‑by‑step instructions for each core feature of the **FounderPilot** project. Follow the guides in alphabetical order to get a fully functional product.

---

## 📂 Folder Structure
```
/docs
 └─ implementation
     ├─ README.md               (overview – you are here)
     ├─ chaos-stream.md          (how to build the live event feed)
     ├─ founder-briefing.md      (tasks, 1‑click agents)
     ├─ risk-radar.md           (risk detection & UI)
     ├─ dashboard.md            (charts, notifications)
     └─ backend.md               (Groq, Whisper, DB integration)
```
---

## How to Use
1. Open the specific markdown file for the feature you want to work on.
2. Follow the **Prerequisites**, **Steps**, and **Verification** sections.
3. Mark each step as done in the corresponding GitHub issue or your personal checklist.

---

## Feature Guides
- **[Chaos Stream](/docs/implementation/chaos-stream.md)** – Build the event ingestion pipeline, connect webhooks, and display the feed.
- **[Founder Briefing](/docs/implementation/founder-briefing.md)** – Create tasks, 1‑click agents, and state sync with `localStorage`/DB.
- **[Risk Radar](/docs/implementation/risk-radar.md)** – Generate risk alerts from events and tie them to tasks.
- **[Dashboard](/docs/implementation/dashboard.md)** – Add Recharts graphs, metrics cards, and notifications panel.
- **[Backend](/docs/implementation/backend.md)** – Replace the demo `localStorage` store with Supabase/Firebase, integrate Groq for inference and Whisper for voice‑to‑text.

---

> **Tip:** After completing a guide, update the corresponding documentation file in `/docs/features/` so the project stays in sync.
