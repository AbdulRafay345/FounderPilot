# Implementation Guide: FounderPilot

This document outlines the current state of implementation, what's been built, and the roadmap for the FounderPilot hackathon project.

## Current State (MVP)

We have successfully migrated the codebase from a generic CRM template to the **FounderPilot** decision engine. The current MVP focuses on demonstrating the core value proposition: turning startup chaos into a daily actionable decision list.

### Completed Features

1. **Clean Slate Architecture**
   - Removed all legacy marketing pages (Pricing, Privacy, old Demo pages).
   - Standardized the `main-navbar` to focus only on Features, Pricing, FAQ, and Auth.
   - Applied a consistent, monochrome/minimalist aesthetic across all components.

2. **Core Pages**
   - `app/page.tsx`: Landing page pitching "AI that runs your startup's daily chaos".
   - `app/pricing/page.tsx`: Two-tier pricing model (Starter vs Pro).
   - `app/faq/page.tsx`: Common questions regarding the AI decision engine.
   - `app/login/page.tsx` & `app/signup/page.tsx`: Minimalist auth pages with clear inputs.

3. **The Dashboard (`app/dashboard/page.tsx`)**
   - **Chaos Stream (Left Column)**: A live feed of raw events (Stripe alerts, GitHub commits, Zendesk tickets, Gmail).
   - **Founder AI Output (Right Column)**:
     - **Today's Briefing**: The top 3 prioritized actions for the day.
     - **1-Click Actions**: Demonstrates the "Auto Follow-up Agent" (e.g., 1-Click Send Reply).
     - **Risk Radar**: Color-coded risk assessment (Critical/Warning/OK) using thin-bordered UI cards.

## Future Roadmap & Next Steps

If the project continues past the hackathon or requires backend implementation:

1. **Backend Integration (Supabase/Firebase)**
   - Connect the auth pages to actual user authentication.
   - Store real "Chaos Stream" events in a database rather than hardcoding them.

2. **API Integrations**
   - **Gmail API**: Fetch real emails and use an LLM to categorize urgency.
   - **GitHub API**: Webhooks for deployment statuses and PRs.
   - **Stripe API**: Webhooks for billing spikes and MRR drops.

3. **AI Brain (Groq & Whisper APIs)**
   - Use Whisper API to transcribe voice inputs (e.g., founder dictating tasks or notes directly into the Chaos Stream).
   - Pass the aggregated data stream to Groq (using Llama 3 or similar) for ultra-fast inference.
   - Use structured JSON outputs from Groq to generate the "Top 5 Tasks" and "Risk Radar" to populate the frontend.
