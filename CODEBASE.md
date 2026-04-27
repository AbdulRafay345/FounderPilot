# Codebase Architecture

This document provides a high-level overview of the FounderPilot codebase to help new developers orient themselves quickly.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives + Tailwind)
- **Icons**: Lucide React
- **Animations**: Framer Motion

## Directory Structure

The repository follows a standard Next.js App Router structure:

```text
├── app/                  # Next.js App Router root
│   ├── dashboard/        # Main application dashboard (Layout & Page)
│   ├── contact/          # Contact page
│   ├── faq/              # FAQ page
│   ├── features/         # Features overview page
│   ├── login/            # Login auth page
│   ├── pricing/          # Pricing tiers page
│   ├── signup/           # Signup auth page
│   ├── layout.tsx        # Root layout (fonts, metadata, ThemeProvider)
│   └── page.tsx          # Marketing landing page
├── components/           # React components
│   ├── ui/               # Reusable shadcn/ui generic components (buttons, cards, inputs, sidebar)
│   └── ...               # App-specific components (main-navbar, footer, contact-form)
├── hooks/                # Custom React hooks (e.g., use-mobile)
├── lib/                  # Utility functions (e.g., utils.ts for Tailwind class merging)
├── public/               # Static assets (SVGs, PNGs, favicon)
├── styles/               # Global CSS files (if any aside from globals.css)
└── tailwind.config.ts    # Tailwind CSS configuration and theme variables
```

## Key Architectural Decisions

1. **Component-Driven UI**: All UI elements are highly modular. We rely heavily on `components/ui/*` for primitives to ensure consistency.
2. **Server vs Client Components**: By default, components in the `app` directory are Server Components. We explicitly use `"use client"` at the top of files that require interactivity (like the dashboard, navbar, and forms).
3. **State Management**: We use a global `AppProvider` in `lib/store.tsx` which leverages React Context and persists data in **Firestore (primary)** when Firebase is configured + the user is signed in, while always keeping **`localStorage` as an automatic fallback** for offline/demo usage.
4. **AI Integration**: The system is designed to use **Groq** for high-speed LLM inference and **Whisper** for voice-to-text. AI logic is abstracted into Server Actions and the global store to allow for easy swapping of models.
5. **Monochrome Aesthetic**: We strictly adhere to a clean, minimalist design system. We avoid loud background colors, preferring white cards with light gray borders (`border-gray-200`) and black/white primary buttons.

