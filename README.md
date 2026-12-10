<div align="center">

# 🌿 Menta Prépa

### The AI study coach that remembers you, built for the hardest two years of French higher education.

**Snap your course. Upload your timetable. Get a week you can actually survive, and a coach that never forgets your weak spots.**

[![Live](https://img.shields.io/badge/live-menta--prepa.vercel.app-2f6f4f?style=for-the-badge)](https://menta-prepa.vercel.app)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL%20v3-blue?style=for-the-badge)](LICENSE)
[![Status](https://img.shields.io/badge/status-beta-orange?style=for-the-badge)](#-status--roadmap)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge)](CONTRIBUTING.md)

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)

<img src="public/menta-prepa-hero.png" alt="Menta Prépa" width="100%" />

</div>

---

## 🔥 The problem

French *classes préparatoires* (CPGE) are two years of pure intensity: tens of thousands of students every year, 30+ hours of class a week, a weekly oral exam (*khôlle*) in front of a teacher, long timed tests almost every week, and a competitive exam at the end that decides their future.

These students don't fail for lack of effort. They fail because of **how** they work: rereading instead of testing themselves, cramming the night before, sacrificing sleep, drowning in to-do lists that were never realistic. Generic AI chatbots make it worse: they hand over the answer, the student feels they understood, and the exam proves otherwise.

**Menta Prépa is built to fix exactly that.**

## ✨ What it does

<table>
<tr>
<td width="50%" valign="top">

### 📸 Snap a course → instant study material
Take a photo of a printed or **handwritten** course, or drop in PDFs. Menta turns it into structured study sheets (*fiches*), flashcards and quizzes, then **grades your answers** with AI.

</td>
<td width="50%" valign="top">

### 🗓️ Upload your timetable → a realistic week
Menta **reads your actual prépa timetable** from a file, then builds concrete study sessions around your classes, khôlles and tests. When life happens, it **rebalances the week** instead of letting the plan collapse.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🧠 A coach with a memory
Unlike a generic chatbot, the Menta coach **remembers you between sessions**: your recurring mistakes, weak points, goals and upcoming deadlines (khôlles, tests, mock exams). It connects today's question to last week's struggle.

</td>
<td width="50%" valign="top">

### 🔁 Spaced repetition, generated for you
Every time you stumble on a notion with the coach, Menta can turn it into a **review card** (a short question, a hint, a way to check yourself), automatically rescheduled at growing intervals.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎤 Five coaching modes
**Mentor** (find the real blocker), **Method** (guided step by step, never spoon-fed), **Oral** (a mock khôlle: the coach plays the examiner), **Exam** (strategy and time management), **Organisation** (dated, realistic plans).

</td>
<td width="50%" valign="top">

### ⏱️ Focus mode
A Pomodoro-style timer to turn the plan into actual deep work.

</td>
</tr>
</table>

## 🧬 How it fits together

```mermaid
flowchart LR
    T["📅 Your timetable<br/>(file upload)"] --> P["🗓️ AI planner"]
    C["📸 Your courses<br/>(photo · PDF)"] --> S["🗂️ Sheets · flashcards · quizzes"]
    S --> P
    P --> W(["✅ A week you can actually do"])
    W --> K["🧠 Coach"]
    K <--> M[("Learner memory<br/>mistakes · weak points · deadlines")]
    K --> R["🔁 Spaced review cards"]
    R --> P
```

## 🚀 What makes Menta different

**1. Learning science, not vibes.** The coach follows an explicit pedagogical doctrine grounded in a curated index of **47 references**: cognitive-science research (retrieval practice, spacing, desirable difficulties, worked examples, implementation intentions, sleep and memory, stress reappraisal) and official exam and jury sources. It makes students **produce** (self-testing, progressive hints) instead of giving them the solution, because research shows that an AI that hands out answers improves practice but hurts exam performance. It never recommends an all-nighter and rejects neuromyths like "learning styles".

**2. Every task is calibrated.** No "reread chapter 4" or "learn the whole course". Every action is small, dated and checkable ("Tuesday 6 pm, library, 3 sequence exercises, 25 minutes"), aimed at the sweet spot where a student succeeds most of the time but still has to think.

**3. A coach that is tested like software.** Menta ships with an **evaluation benchmark of 40 realistic student scenarios** ([`docs/coach-eval/`](docs/coach-eval/)), scored on a 7-criterion rubric: pedagogy, evidence, precision, task calibration, honesty and tone. Safety scenarios (burnout, distress, all-nighters, stimulant misuse) are hard gates: **a prompt or model change ships only if the scores don't drop.**

**4. Built for the real CPGE system.** A detailed nomenclature of CPGE tracks, years, national options and languages, cross-checked against official sources ([`docs/cpge-audit-2026.md`](docs/cpge-audit-2026.md)), so the planner and coach know exactly what each student is preparing for.

**5. Privacy by design.** Every table is protected by Postgres row-level security: a student only ever sees their own data. The learning profile requires explicit consent and can be deleted by the student at any time.

**6. Open source, for real.** AGPL v3. Any school, teacher or student association can audit it, self-host it and improve it.

## 💸 Free where it matters

The planner, study sheets, quizzes, flashcards and Focus mode are **free for every student**. Paid plans only raise the monthly number of AI coach messages.

## 🛠️ Tech stack

| Layer | Tech |
| --- | --- |
| App | [Next.js](https://nextjs.org/) (App Router), React, TypeScript |
| UI | [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide](https://lucide.dev/) |
| Data & auth | [Supabase](https://supabase.com/) (Postgres + row-level security) |
| AI | OpenAI API (vision, structured outputs) |
| Payments | Stripe |
| Hosting | [Vercel](https://vercel.com/) |
| CI | GitHub Actions: type-check + production build on every pull request |

## ⚡ Getting started

Requirements: Node.js 22+ and npm.

```bash
git clone https://github.com/kevo13-web/Menta-Prepa-.git
cd Menta-Prepa-
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # → http://localhost:3000
```

<details>
<summary><b>Environment variables</b></summary>

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase project (client side) |
| `SUPABASE_SECRET_KEY` | Supabase server-side access |
| `OPENAI_API_KEY`, `OPENAI_GRADING_MODEL`, `OPENAI_SHEET_MODEL` | AI features |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*` | Subscriptions (optional for local development) |

Database: run [`supabase/schema.sql`](supabase/schema.sql), then the files in [`supabase/migrations/`](supabase/migrations/), in your Supabase project.

</details>

<details>
<summary><b>Useful commands</b></summary>

```bash
npm run typecheck   # TypeScript checks
npm run build       # production build
OPENAI_API_KEY=... node --experimental-strip-types scripts/coach-eval.ts   # run the coach benchmark
```

</details>

<details>
<summary><b>Project structure</b></summary>

```
app/          pages and API routes (planning, sheets, quiz, coaching, billing)
components/   UI components
lib/          core logic: AI generation, coach doctrine & memory, Supabase helpers
data/         site content (tips, texts), editable without coding
docs/         CPGE nomenclature audit, coach evaluation benchmark
scripts/      tooling (coach benchmark runner)
supabase/     database schema and migrations
```

</details>

## 🧭 Status & roadmap

Menta Prépa is in **beta**, currently tested by CPGE students ahead of its public launch.

- [x] AI planner with timetable reading and weekly rebalancing
- [x] Sheets, flashcards and quizzes from photos and PDFs
- [x] Coach with memory, five modes and spaced review cards
- [x] Coach evaluation benchmark with safety gates
- [ ] Public launch
- [ ] English documentation for contributors
- [ ] Community-written method guides for khôlles and concours
- [ ] Publish the CPGE nomenclature as a reusable open dataset

## 🤝 Contributing

Menta is built **by prépa students, for prépa students**, and every kind of help counts: bug reports, feature ideas, method tips for khôlles and concours, or code. Read [CONTRIBUTING.md](CONTRIBUTING.md) (in French) and look for issues labelled **good first issue**.

## 📄 License

Free software under the [GNU Affero General Public License v3.0](LICENSE): use it, study it, self-host it, improve it. If you run a modified version as a public service, share your changes under the same license.

<div align="center">
<br/>
<sub>Made with 🌿 by <a href="https://github.com/kevo13-web">@kevo13-web</a>, a khâgne student who needed this tool and decided to build it.</sub>
</div>
