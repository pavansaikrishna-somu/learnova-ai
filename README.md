# Learnova AI — Smart Education Platform

Learnova AI is a modern, responsive student learning workspace designed to support both Web and Android through a shared backend architecture.

## Phase 1 (Completed): Web Frontend

- **Landing Page (`/`)**: Responsive navigation bar, interactive hero preview, feature pillars, benefits, and platform architecture overview.
- **Authentication (`/login`, `/signup`)**: Client-side validated Login & Signup flows with password strength feedback and one-click Demo Student access.
- **Student Dashboard (`/dashboard`)**: KPI overview, daily study goal tracking, quick-launch tools, subject mastery bars, and live activity feed.
- **AI Doubt Solver (`/doubt-solver`)**: Multi-thread doubt workspace with subject selection, drag-and-drop image upload UI, and simulated step-by-step tutor walkthroughs.
- **Smart Notes Generator (`/smart-notes`)**: Generates structured summaries, Cornell notes, cheat-sheets, or flashcards from pasted text, complete with interactive flip flashcards and search.
- **AI Quiz Generator (`/quiz-generator`)**: Configurable subject/topic/difficulty quiz builder with instant grading and per-question explanations.
- **Progress Tracker (`/progress`)**: Weekly study minutes chart, milestone progress, subject mastery cards, and recent quiz attempts table.

> **Note:** Phase 1 uses simulated mock AI services (`web/src/services/mockAiService.ts`) and sample student data until the Node.js/Express + MongoDB backend is connected.

## Folder Structure

```text
Learnova AI/
├── package.json              # Root scripts (dev, build, typecheck, preview)
├── shared/                   # Shared TypeScript types & subject constants (Web + Express + Expo)
│   ├── constants/subjects.ts
│   └── types/index.ts
└── web/                      # React + Vite + TypeScript Web Application
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── components/       # Reusable UI & AppLayout shell
        ├── context/          # AuthContext & StudyDataContext
        ├── data/             # Realistic sample datasets
        ├── pages/            # Landing, Auth, Dashboard, DoubtSolver, SmartNotes, QuizGenerator, Progress
        ├── services/         # API config & mock AI service adapters
        └── styles/           # Design tokens & global modern CSS
```

## Running Locally

From the project root:

```bash
npm run dev
```

Or inside `web/`:

```bash
cd web
npm run dev
npm run typecheck
npm run build
```

