# System Prompt & Project Context for AI Agents

**DO NOT IGNORE THIS FILE. READ THIS BEFORE MAKING ANY CHANGES.**

You are working on the **FounderPilot** project. This is a Next.js (App Router) web application designed to be a "Decision Engine" for startup founders, not just a chatbot wrapper.

## Project Vision
"FounderPilot turns startup chaos into a daily decision list by detecting risks, priorities, and missed actions across all tools."

## Core Features
1. **The Chaos Stream**: A feed of raw events from GitHub, Stripe, Gmail, Zendesk, etc.
2. **Founder AI Output (Briefing)**: The top 5 things the founder MUST do today.
3. **Risk Radar**: Color-coded risks (Critical 🔴, Warning 🟡, OK 🟢) detected across the startup.
4. **Auto Follow-up Agent**: 1-click action buttons inside the briefing that auto-resolve tasks.

## Codebase Rules
1. **Tech Stack**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Recharts.
   - **AI Brain**: Groq (for fast LLM inference) and Whisper (for voice-to-text input).
2. **Design Scheme**: STRICT monochrome/minimalist aesthetic. 
   - Primary buttons: `bg-black text-white rounded-full`.
   - Cards: `bg-white border-gray-200 shadow-sm`.
   - Avoid colorful backgrounds or gradients. Use thin left-borders or small pastel rounded icons (`bg-red-50 text-red-600 p-1.5 rounded-full`) for emphasis.
3. **State Management**: The app uses a React Context (`lib/store.tsx`) synced with `localStorage`. Do NOT bypass this store when adding new interactive features.
4. **Docs**: Always update the markdown files in the `/docs` folder when you implement a new feature.

## Documentation Structure
The `/docs` directory contains the detailed specifications of what has been implemented. When you update a feature, you MUST update its corresponding doc:
- `/docs/features/chaos-stream.md`
- `/docs/features/founder-briefing.md`
- `/docs/features/risk-radar.md`
- `/docs/ai-chat/overview.md`
