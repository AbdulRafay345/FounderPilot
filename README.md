# 🚀 FounderPilot: AI that runs your startup’s daily chaos

[![Build Status](https://img.shields.io/badge/Build-Success-brightgreen)](https://github.com/abdullahrajpot/GDG-hackathon)
[![Hackathon](https://img.shields.io/badge/Hackathon-Build%20with%20AI-blue)](https://github.com/abdullahrajpot/GDG-hackathon)
[![Tech Stack](https://img.shields.io/badge/Next.js%20%7C%20Tailwind%20%7C%20Groq%20%7C%20Whisper-black)](https://github.com/abdullahrajpot/GDG-hackathon)

**FounderPilot** is a high-performance decision engine for early-stage founders. It turns fragmented startup "chaos" (emails, tasks, commits, alerts) into a sharp, actionable daily briefing. Stop organizing—start executing.

---

## 💡 The Problem
Founders are drowning in information. Between Notion, Slack, Gmail, and GitHub, the "signal" gets lost in the "noise." 

**FounderPilot** answers only one question:  
> *“What are the 5 things I MUST do today to not break my startup?”*

---

## 🔥 Key Features

### 🧠 1. Founder Risk Radar
Continuous monitoring of business health. The AI detects:
- ❌ **Missed Investor Replies:** High-stakes follow-ups.
- ❌ **Silent Customers:** Incomplete onboarding detection.
- ❌ **Broken Deployments:** Immediate dev attention.
- ❌ **Cost Spikes:** Unforeseen API or infrastructure burn.

### 🌊 2. Chaos Stream
A unified, real-time feed of everything happening across your stack. No more tab-switching.

### ⚡ 3. 1-Click Action Briefing
A daily decision list with pre-drafted responses.
- **Auto Follow-up Agent:** Context-aware drafts for investors and customers.
- **Voice Dictation:** Use **Whisper** to dictate responses on the go.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **AI Brain:** [Groq](https://groq.com/) (Llama 3/70B for fast inference)
- **Voice-to-Text:** [Whisper API](https://openai.com/research/whisper)
- **State:** Persistent `localStorage` with React Context (Supabase/Firebase ready)
- **Visuals:** [Recharts](https://recharts.org/) for chaos metrics

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- [Groq API Key](https://console.groq.com/)

### Installation

1. **Clone the repo:**
   ```bash
   git clone https://github.com/abdullahrajpot/GDG-hackathon.git
   cd GDG-hackathon
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Add your `GROQ_API_KEY`.

   Optional (recommended for “real” auth + cloud persistence):
   - Set the `NEXT_PUBLIC_FIREBASE_*` variables to enable **Firebase Auth + Firestore**.
   - In Firebase Console: enable **Firestore (Native mode)**, then publish the rules file **`firestore.rules`** from this repo so each user can read/write `users/{uid}/...`.
   - For **Google / Gmail**: set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET`, and **`NEXTAUTH_URL`** (e.g. `http://localhost:3000` in dev). In Google Cloud Console, add the redirect URI `http://localhost:3000/api/auth/callback/google` (and your production callback). Connect Google with the **same email** as your Firebase account.
   - If Firebase isn’t configured or is unavailable, the app automatically falls back to `localStorage` demo mode.

4. **Run development server:**
   ```bash
   npm run dev
   ```

---

## 📂 Project Structure

- `/app/dashboard`: Core application pages.
- `/components`: Reusable UI components.
- `/lib/store.tsx`: Global state management & persistence.
- `/docs/implementation`: Step-by-step guides for feature builds.

---

## 🤝 Contribution & Collaboration

See [COLLABORATION.md](./COLLABORATION.md) for team rules and [CODE_STYLE.md](./CODE_STYLE.md) for development standards.

Built by **Abdullah** for the **Build with AI Hackathon 2026**.
