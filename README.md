<a id="top"></a>

<div align="center">

<img src="src/assets/rubricheck-logo.png" alt="RubriCheck logo" width="88" />

# RubriCheck

### AI-assisted rubric-based answer feedback, verified by faculty

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-5A3E36?style=flat-square&logo=vercel&logoColor=FFF8F3)](https://rubricheck-three.vercel.app/)
[![React](https://img.shields.io/badge/React-19-F4C3C4?style=flat-square&logo=react&logoColor=5A3E36)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-F0DD9D?style=flat-square&logo=vite&logoColor=5A3E36)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-5A3E36?style=flat-square&logo=typescript&logoColor=FFF8F3)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-EBD5D0?style=flat-square&logo=tailwindcss&logoColor=5A3E36)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_API-Flash-F0DD9D?style=flat-square&logo=googlegemini&logoColor=5A3E36)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Hosted_on-Vercel-FFF8F3?style=flat-square&logo=vercel&logoColor=5A3E36)](https://vercel.com/)
[![Faculty-in-the-loop](https://img.shields.io/badge/Workflow-Faculty--in--the--loop-F4C3C4?style=flat-square)](https://rubricheck-three.vercel.app/)

<br />

[![Open Live App](https://img.shields.io/badge/Open_Live_App_%E2%86%92-5A3E36?style=for-the-badge&logo=vercel&logoColor=FFF8F3)](https://rubricheck-three.vercel.app/)

<br />

<img src="screenshots/dashboard-desktop.png" alt="RubriCheck Dashboard desktop view showing active subject KPIs and calibration charts" width="860" />

</div>

---

## Table of Contents

- [Project Info](#project-info)
- [The Problem and the Solution](#the-problem-and-the-solution)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Prompt Engineering Techniques Used](#prompt-engineering-techniques-used)
- [Screenshots Gallery](#screenshots-gallery)
- [Evaluation Results](#evaluation-results)
- [Responsible AI](#responsible-ai)
- [Tech Stack & Project Structure](#tech-stack--project-structure)
- [Getting Started & Deployment](#getting-started--deployment)
- [3-Minute Demo Script](#3-minute-demo-script)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Roadmap](#roadmap)
- [Acknowledgements & License](#acknowledgements--license)

---

## Project Info

| Field | Details |
| :--- | :--- |
| **Institution** | Atria Institute of Technology, Department of Information Science & Engineering (Dept. of ISE) |
| **Subject** | Prompt Engineering (`BPEGI515D`) |
| **Problem Statement** | `P05` — Rubric-Based Answer Feedback Assistant |
| **Live Deployment** | [https://rubricheck-three.vercel.app/](https://rubricheck-three.vercel.app/) |

### Team

| Member | Role |
| :--- | :--- |
| _Team Member 1_ | Prompt Designer |
| _Team Member 2_ | Prototype Developer |
| _Team Member 3_ | Tester and Evaluator |
| _Team Member 4_ | Documentation and Demo Lead |

---

## The Problem and the Solution

Grading open-ended student answers manually across a full cohort is slow, repetitive, and prone to drift as fatigue sets in. Returning only a final mark without criterion-level reasons leaves students unsure how to improve, while generic AI graders can hallucinate intent, over-reward wordy responses, or fall for embedded prompt injections. RubriCheck bridges this gap by generating evidence-quoted draft scores, rubric-grounded self-corrections, and improvement tips that remain drafts until a faculty member approves or overrides them.

**Quick example:** Answer: `"Polymorphism means many forms."` · Rubric: `Definition (2), Example (2), Use (1)` -> Score: **`2/5`** (`1/2` Definition for naming the concept without dispatch mechanics, `1/2` or `0/2` Example depending on snippet, `0/1` Use with no software rationale).

---

## Key Features

| Feature | Capability |
| :--- | :--- |
| **Rubric Builder** | Author custom 5-point rubrics with dynamic criteria, full/partial/zero descriptors, live point-budget ring validation, and multiple saved questions per subject. |
| **Evaluate with Justified Marks and Tips** | Split-pane grading view showing quoted answer evidence highlighted on hover, criterion marks, reasons, and two actionable improvement tips per script. |
| **Faculty Verification** | Inline per-criterion mark overrides, editable student self-corrections, optional faculty comments, and an explicit "Verified by faculty" sign-off stamp. |
| **Prompt Lab with Version History** | Edit scoring instructions live, attach required "what changed and why" notes, inspect the two few-shot anchors, and restore any prior prompt version. |
| **Batch Test Ledger** | Dynamic session ledger populated from Evaluate, CSV imports, or split PDFs, with Basic vs. Optimized prompt comparison, request throttling, and retry backoff. |
| **Agreement Matrix and Run History** | Compute exact match %, within +/-1 %, MAE, and a 5-band Teacher-vs-AI confusion matrix alongside a timestamped Run History comparison table. |
| **Bias Check** | Generate four surface variants from one baseline answer (3x padded, minimal, spelling errors, formal vocabulary) and verify score invariance side by side. |
| **Photo and PDF Answer Upload** | Capture via rear camera or upload JPG, PNG, WEBP, and multi-page PDFs (combined or one answer per page) with mandatory human transcription confirmation before scoring. |
| **Class Results PDF with Student Corrections** | Printable A4 class summary table with per-criterion columns, score-distribution chart, optional one-page-per-student feedback sheets, and Excel-compatible CSV export. |
| **Records PDF** | Readable, paginated A4 archive of stored records scoped by current subject, past session, or all subjects, with toggles for answers, corrections, and unverified drafts. |
| **Subjects History** | Keep courses strictly isolated with a searchable top-bar subject switcher, `/subjects` card grid, read-only past subject protection, and per-session history views. |
| **CSV Import and Export** | Import any number of student rows or teacher marks via CSV (with `Subject` column support) and export full session spreadsheets anytime. |

[Back to top](#top)

---

## How It Works

```mermaid
flowchart LR
    T["Teacher"] --> R["Rubric (5-pt Criteria)"]
    R --> S["Student Answer (Typed / Photo / PDF)"]
    S --> G["Gemini Scoring with Rubric Prompt"]
    G --> D["AI Draft Marks, Reasons, Tips & Corrections"]
    D --> V["Faculty Verification (Approve / Override)"]
    V --> B["Batch Test Records & Agreement Matrix"]
    B --> P["Class Results PDF & Records PDF"]
```

---

## Prompt Engineering Techniques Used

| Technique | Application in RubriCheck |
| :--- | :--- |
| **Rubric-guided prompting** | Injects the exact question, criterion weights, and full/half/zero descriptors so marks are awarded solely against explicit rubric criteria. |
| **Few-shot scoring examples** | Anchors calibration with two contrast exemplars (`5/5` exemplar and `2/5` partial answer) inside the system prompt. |
| **Reflective self-check** | Instructs the model to verify before responding that criterion marks sum to `total`, no score exceeds `max`, and every mark cites quoted evidence. |
| **Structured JSON output** | Enforces a typed JSON schema containing criteria marks, quoted evidence, reasons, `correction` objects, `tips`, `confidence`, and review flags, with totals recomputed in code. |
| **Prompt-injection guard** | Frames student text strictly as untrusted data inside delimited tags, ignores embedded grading commands, and surfaces `injection_detected` alerts. |
| **CLEAR framework** | Applies Concise examiner instructions, Logical step ordering, Explicit rubric constraints, Adaptive handling via Prompt Lab versions, and Reflective validation checks. |

[Back to top](#top)

---

## Screenshots Gallery

<details>
<summary><strong>Dashboard & Subjects History (Desktop & Mobile)</strong></summary>

| Screen | Preview | Caption |
| :--- | :--- | :--- |
| **Dashboard (Desktop)** | <img src="screenshots/dashboard-desktop.png" alt="Dashboard desktop" width="540" /> | Active subject KPIs, score distribution, and AI-vs-Teacher chart. |
| **Dashboard (Mobile)** | <img src="screenshots/dashboard-mobile.png" alt="Dashboard mobile" width="240" /> | Responsive mobile layout with bottom navigation and subject chip. |
| **Subjects Directory (Desktop)** | <img src="screenshots/subjects-desktop.png" alt="Subjects directory desktop" width="540" /> | Subject cards with search, Active/Archived filter, sort, and General migration banner. |
| **Subject Detail (Desktop)** | <img src="screenshots/subject-detail-desktop.png" alt="Subject detail desktop" width="540" /> | Session timeline, read-only past subject guard, and session score trend chart. |
| **Subjects (Mobile)** | <img src="screenshots/subjects-mobile.png" alt="Subjects mobile" width="240" /> | Mobile subject cards and action controls at `390x844`. |

</details>

<details>
<summary><strong>Rubric Builder & Evaluate Workflow (Desktop & Mobile)</strong></summary>

| Screen | Preview | Caption |
| :--- | :--- | :--- |
| **Rubric Builder (Desktop)** | <img src="screenshots/rubrics-desktop.png" alt="Rubric Builder desktop" width="540" /> | Dynamic criteria editor with 5-point progress ring and saved subject questions. |
| **Rubric Builder (Mobile)** | <img src="screenshots/rubrics-mobile.png" alt="Rubric Builder mobile" width="240" /> | Stacked rubric criteria cards with accessible controls. |
| **Evaluate (Desktop)** | <img src="screenshots/evaluate-desktop.png" alt="Evaluate desktop" width="540" /> | Split view with evidence highlighting, faculty verification, and 3x consistency check. |
| **Evaluate (Mobile)** | <img src="screenshots/evaluate-mobile.png" alt="Evaluate mobile" width="240" /> | Responsive grading flow with input mode tabs and verification bar. |

</details>

<details>
<summary><strong>Batch Test, Class Results PDF & Records PDF (Desktop & Mobile)</strong></summary>

| Screen | Preview | Caption |
| :--- | :--- | :--- |
| **Batch Test (Desktop)** | <img src="screenshots/batch-desktop.png" alt="Batch Test desktop" width="540" /> | Evaluation ledger, Agreement Matrix, Run History, and Saved Records. |
| **Batch Test (Mobile)** | <img src="screenshots/batch-mobile.png" alt="Batch Test mobile" width="240" /> | Horizontally scrollable table inside bounded mobile viewport. |
| **Class Results PDF (Desktop)** | <img src="screenshots/class-results-desktop.png" alt="Class Results PDF desktop" width="540" /> | Class summary table, score chart, and per-student self-correction sheets. |
| **Class Results PDF (Mobile)** | <img src="screenshots/class-results-mobile.png" alt="Class Results PDF mobile" width="240" /> | Mobile preview of class report and verified student sheets. |
| **Records PDF (Desktop)** | <img src="screenshots/records-pdf-desktop.png" alt="Records PDF desktop" width="540" /> | Readable A4 evaluation archive with cover, summary, table, and student pages. |
| **Records PDF (Mobile)** | <img src="screenshots/records-pdf-mobile.png" alt="Records PDF mobile" width="240" /> | Responsive preview of A4 evaluation records archive. |

</details>

<details>
<summary><strong>Bias Check, Responsible AI & Project Report (Desktop & Mobile)</strong></summary>

| Screen | Preview | Caption |
| :--- | :--- | :--- |
| **Bias Check (Desktop)** | <img src="screenshots/bias-desktop.png" alt="Bias Check desktop" width="540" /> | Five surface-level answer variants scored side by side for style invariance. |
| **Bias Check (Mobile)** | <img src="screenshots/bias-mobile.png" alt="Bias Check mobile" width="240" /> | Mobile comparison of baseline vs. padded, minimal, typo, and formal variants. |
| **Responsible AI (Desktop)** | <img src="screenshots/responsible-ai-desktop.png" alt="Responsible AI desktop" width="540" /> | Data privacy disclosures, known limitations, and faculty review checklist. |
| **Responsible AI (Mobile)** | <img src="screenshots/responsible-ai-mobile.png" alt="Responsible AI mobile" width="240" /> | Mobile governance charter and checklist. |
| **Project Report (Desktop)** | <img src="screenshots/report-desktop.png" alt="Project Report desktop" width="540" /> | Unified printable P05 report with prompt versions, run history, and failure cases. |
| **Project Report (Mobile)** | <img src="screenshots/report-mobile.png" alt="Project Report mobile" width="240" /> | Mobile view of the printable P05 project report. |

</details>

[Back to top](#top)

---

## Evaluation Results

> **Note:** Fill with real results from Batch Test Run History after scoring your cohort in Live Mode with verified teacher marks.

| Prompt Mode | Scripts Compared | Exact Match % | Within +/-1 % | Mean Absolute Error (MAE) | Injections Flagged |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Basic Prompt** _(naive rubric instruction)_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ |
| **Optimized Prompt (v1 + 2 few-shot anchors)** | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ |
| **Prompt Lab Later Version (v2+)** | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ |

---

## Responsible AI

- **Faculty decide final marks:** AI outputs draft scores, quoted evidence, and self-correction suggestions only; unverified records remain labelled as AI drafts and are excluded from official Class Results unless explicitly included.
- **Sample data only:** Avoid uploading confidential or personally identifiable institutional records; keep uploaded scripts anonymized or sample-based.
- **Handwriting recognition limits:** Vision transcription can misread unclear handwriting; scripts marked with low legibility or `[illegible]` tokens automatically require manual transcription confirmation and review.
- **Browser-only storage:** Subjects, rubrics, sessions, prompt versions, and evaluations live exclusively in your browser's `localStorage`, while uploaded images and PDFs are never persisted.
- **Frontend API key exposure:** Because `VITE_GEMINI_API_KEY` runs in a client-side Vite build when Live Mode is active, restrict your Gemini API key by HTTP referrer in Google AI Studio or run Demo Mode offline.
- **Download records regularly:** Export **Records PDF** (for reading and printing) and **Download CSV/Excel** (for re-importing rows or marks) before clearing browser storage.

[Back to top](#top)

---

## Tech Stack & Project Structure

| Layer | Technology |
| :--- | :--- |
| **UI Framework** | React 19, TypeScript 5.7, React Router DOM v7 |
| **Build Tool** | Vite 6 |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion (`prefers-reduced-motion` aware), Lucide React |
| **Charts & PDF Parsing** | Recharts, `pdfjs-dist`, CSS `@page` A4 Print Layouts |
| **AI & Offline Mode** | Google Gemini API (Flash with 404 fallback + 429/503 exponential backoff) + Demo Mode |
| **E2E Verification** | Playwright headless Chromium (`1440x900` desktop & `390x844` mobile) |

```text
RubriCheck/
├── index.html                  # App entry & favicon
├── package.json                # Dependencies and npm scripts
├── .env.example                # Template for optional VITE_GEMINI_API_KEY
├── public/
│   └── favicon.png             # Custom RubriCheck favicon
├── screenshots/                # Desktop & mobile Playwright screenshots
├── scripts/
│   └── smoke-test.mjs          # End-to-end Playwright layout, contrast & flow suite
└── src/
    ├── assets/                 # Custom bundled RubriCheck logo
    ├── components/
    │   ├── batch/              # Row review panel, Saved Records, Records PDF options modal
    │   ├── evaluate/           # Camera modal, Media upload, Transcription review, Prompt Lab
    │   ├── layout/             # AppShell, Sidebar, TopBar, SubjectSwitcher, MobileNav
    │   ├── subjects/           # Create/Edit Subject modal
    │   └── ui/                 # AgreementMatrix, ScoreRing, ProviderBadge, Toasts, Logo
    ├── config/                 # Navigation routes metadata
    ├── context/                # WorkspaceContext, DemoModeContext, ToastContext
    ├── data/                   # Preloadable 15-script calibration sample set
    ├── lib/                    # llm.ts, media.ts, batchCsv.ts, unifiedStore.ts, storage.ts
    ├── pages/                  # Dashboard, Subjects, SubjectDetail, RubricBuilder, Evaluate,
    │                           # BatchTest, ClassResults, RecordsPdf, BiasCheck, ResponsibleAI, Report
    └── types/                  # Shared TypeScript interfaces
```

[Back to top](#top)

---

## Getting Started & Deployment

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/RubriCheck.git
   cd RubriCheck
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure optional Gemini API key** (Demo Mode works out of the box with no key):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add an HTTP-referrer-restricted key:
   ```env
   VITE_GEMINI_API_KEY=your_restricted_gemini_api_key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Run the Playwright smoke test** (with the dev server running on port `5173`, or pass `SMOKE_URL`):
   ```bash
   node scripts/smoke-test.mjs
   ```

### Deploy on Vercel

1. Connect the repository in Vercel and keep the Vite build command (`npm run build`) and output directory (`dist`).
2. Add `VITE_GEMINI_API_KEY` in **Project Settings -> Environment Variables** if enabling Live Mode.
3. Add a `vercel.json` at the repository root so direct visits to client-side routes like `/subjects`, `/evaluate`, or `/class-results` rewrite cleanly to `index.html`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

[Back to top](#top)

---

## 3-Minute Demo Script

1. **0:00 – 0:25 | Subjects & Dashboard (`/subjects`, `/`)** — Show the active subject Blush chip in the top bar, switch or create a subject (`Java` / `AI/ML`), and review the Dashboard KPIs and charts scoped to that subject.
2. **0:25 – 0:55 | Rubric Builder (`/rubrics`)** — Inspect the 5-point rubric (`Definition 2`, `Example 2`, `Use 1`), adjust a weight to demonstrate the live progress ring warning, and restore `5 / 5`.
3. **0:55 – 1:45 | Evaluate, Multimodal Transcription & Verification (`/evaluate`)** — Open **Prompt Lab** to inspect few-shot anchors and change notes, test prompt injection defense, evaluate an answer, inspect hover-linked evidence, edit a student self-correction note, and stamp **Approve Draft** (`Verified by faculty`).
4. **1:45 – 2:25 | Batch Test & Saved Records (`/batch`)** — Show the automatically saved row, import a multi-student CSV, run **Run all**, inspect the **Agreement Matrix** and **Run History**, and open **Download Records PDF** (`/records-pdf`) to show readable A4 archiving.
5. **2:25 – 3:00 | Class Results PDF, Bias Check & Responsible AI (`/class-results`, `/bias`, `/responsible-ai`)** — Toggle **Class Results PDF** individual feedback sheets showing verified corrections, run **Bias Check** across 5 style variants, and review the **Responsible AI** checklist.

---

## Keyboard Shortcuts

| Shortcut | Context | Action |
| :--- | :--- | :--- |
| `Ctrl+Enter` / `Cmd+Enter` | Evaluate page | Run **Evaluate Answer** |
| `Esc` | Global drawers & modals | Close **Prompt Lab** drawer, **Camera Capture** modal, or active top-bar dropdown |

---

## Roadmap

- **Backend Database Persistence:** Sync subjects, sessions, rubrics, and verified marks to an authenticated server database across devices.
- **Multi-Faculty Accounts:** Role-based instructor login, co-grader calibration workflows, and audit logs.
- **Rubric Import:** Direct import of institutional rubrics from CSV, JSON, and LMS rubric templates.

---

## Acknowledgements & License

- Built for **BPEGI515D — Prompt Engineering** (`P05: Rubric-Based Answer Feedback Assistant`) at **Atria Institute of Technology, Dept. of ISE**.
- Uses Google Gemini Flash APIs, React, Vite, Tailwind CSS, Recharts, Framer Motion, and `pdfjs-dist`.
- **License:** _Add your chosen open-source license here (e.g. MIT License — `LICENSE` file)._

[Back to top](#top)
