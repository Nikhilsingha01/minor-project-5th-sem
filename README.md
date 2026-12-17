# AI Career Guidance System

A full-stack career guidance platform built for students and freshers to discover high-fit career paths across tech, hybrid, and non-tech fields, analyze skill gaps, and follow a structured plan toward job readiness.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend & Auth:** Supabase (PostgreSQL with Row Level Security, Email/Google Auth, Storage)
- **AI Engine:** Google Gemini API (`@google/genai`) called strictly server-side with Zod schema validation and per-user rate limiting
- **Charts & Export:** Recharts (skill-gap radar & progress bar charts), jsPDF (downloadable career dossier), `unpdf` (PDF resume text extraction)

## Features

- **Landing Page & Auth:** Editorial cream/terracotta design (`Fraunces` + `Inter`), email/Google OAuth login, password reset, and protected routes.
- **Multi-Step Onboarding:** Captures education, branch, graduation year, current skill levels (1–5), interests, work style, goals, and weekly study hours.
- **Career Assessment & Top 5 Matches:** 15-question aptitude, interest, and personality check with saved progress and AI-matched top 5 careers (labeled as guidance, not guarantees).
- **Career Explorer & Comparison:** Searchable and filterable catalog of 22+ tech, hybrid, and non-tech careers with detail pages, side-by-side comparison of up to 3 roles, and BLS market references.
- **Skill Gap Radar & Roadmap:** Interactive Recharts radar chart comparing current vs. required skills, plus a study-hour calibrated month-by-month roadmap with checkable tasks, projects, and milestones.
- **Resume Analyzer, Mock Interview & AI Mentor:** PDF resume upload with ATS score and line-by-line edits, role-specific mock interviews with scoring and history, and streaming context-aware mentor chat.
- **Curated Resources, PDF Report, Settings & Admin Panel:** Database-curated learning links (never AI-invented), downloadable PDF report, self-service account deletion, and role-protected admin catalog management.

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
