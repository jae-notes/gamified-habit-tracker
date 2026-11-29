# PIXEL QUEST (`gamified-habit-tracker`)

> **A 16-bit AI-Verified Habit RPG** where an AI Game Master inspects daily habit proofs, appraises quest effort, and evolves a 100% code-driven `36×48` pixel-art hero as you level up.

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-Neon_Postgres-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-Multimodal_JSON-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

---

## Visual Showcase

### Mobile-First iPhone Experience (`390×844` PWA)

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/mobile-quests.png" alt="Mobile Quests Tab" width="220" /><br />
      <sub><b>1. Quests Tab (Default)</b><br />Slim HUD, tailored quests &amp; thumb FAB</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/mobile-hero.png" alt="Mobile Hero Card" width="220" /><br />
      <sub><b>2. Procedural 3:4 Hero Card</b><br />Guild Title, 4D Aura &amp; Arcane Staff</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/hero-exhausted.png" alt="Exhausted HP Debuff State" width="220" /><br />
      <sub><b>3. Exhausted Debuff (&le;20% HP)</b><br />Pixel fatigue FX &amp; paused 1.0x streak</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/quest-forge-modal.png" alt="Forge New Quest Modal" width="220" /><br />
      <sub><b>4. Forge New Quest Modal</b><br />GM Auto-Appraise &amp; Resource-to-Quest</sub>
    </td>
  </tr>
</table>

### Responsive Desktop Dashboard (`1280×900`)

<p align="center">
  <img src="docs/screenshots/desktop-overview.png" alt="Desktop 2-Column RPG Dashboard" width="100%" />
</p>

---

## Key Features

- **100% Procedural `36×48` Pixel Art Engine (Zero Image Assets)**
  - Every pixel on the strict `aspect-[3/4]` SVG character card (`shape-rendering="crispEdges"`) is generated in code across 4 reactive layers: **Background**, **Hero & Armor**, **Weapon**, and **Ambient FX**.
  - **6 Visible Armor & Realm Evolutions (Lv 1–50)** — *Novice* (Campfire Village), *Adventurer* (Emerald Forest), *Vanguard* (Highland Fortress), *Champion* (Twilight Ruins), *Sovereign* (Stormy Mountain Peak), and *Legend* (Floating Aurora Citadel) — plus a mysterious **`???` hidden endgame tier** waiting beyond the apparent cap.
  - **4 Dynamic Dominant-Stat Weapons** — Your highest stat automatically equips a **Pixel Greatsword** (`STR`), **Glowing Arcane Staff** (`INT`), **Floating Mystic Orb** (`WIS`), or **Tower Shield** (`VIT`).
- **AI Game Master Verification (Gemini Multimodal + Structured JSON)**
  - **Visual Mode:** Upload a habit photo (workout, meal, workspace) + optional note.
  - **Grounded Mode:** Upload study/craft proof (book page, recipe sheet, code screen) **and** a 2–3 sentence summary — Gemini performs OCR/visual grounding to verify your summary genuinely reflects the image.
  - **Reflection Mode:** Rejects low-effort replies like `"done"` or `"good"`, preserving your draft with a constructive GM tip so you can improve and retry immediately.
- **30-Second Guild Onboarding & AI Quest Forging**
  - **Personalized Guild Registration:** Pick from 6 occupation presets (*Developer*, *Chef / Culinary*, *Creator / Designer*, *Fitness / Athlete*, *Student*, *Entrepreneur*) or any **Custom** profession, set personal goals and a daily time budget (`30m` / `1h` / `2h+`), and receive an RPG **Guild Title** (e.g., *Hearth Alchemist*, *Code Artificer*) + 4–5 tailored quests.
  - **Auto-Appraise by GM:** Objectively evaluates quest difficulty relative to your occupation and time budget (preventing trivial tasks like *"drink a glass of water"* from being inflated to Hard 100 XP).
  - **From Resource (AI):** Paste any book Table of Contents, workout split, recipe list, or study syllabus to generate 3–5 selectable RPG quest drafts and batch-add them in one tap.
- **Calibrated RPG Math & 3-State HP System**
  - **Linear 1-Year XP Curve:** `xpForNextLevel(L) = 100 + 30 * (L - 1)` paired with a Streak XP multiplier (`+10%/day`, capped at `2.0x`).
  - **3-State HP Loop (20% max HP missed-day penalty):**
    - **Healthy (`> 40% HP`):** Full active streak multiplier and golden aura frame (`streak >= 3`).
    - **Fatigued (`21%–40% HP`):** 1-day advance amber warning banner & HUD pulse before exhaustion hits.
    - **Exhausted (`<= 20% HP`):** Pauses the streak XP multiplier at `1.0x` (without wiping your streak count) and renders dimmed pixel fatigue FX until a single verified quest heals HP back above `20%`.
- **Mobile-First PWA & Built-In Dev Sandbox**
  - Compact single-row sticky top HUD, bottom 3-tab navigation (`Quests`, `Hero`, `Log`) with iPhone safe-area padding, natural full-page scrolling logs, and standalone `manifest.json` support for iOS **Add to Home Screen**.
  - Open **Settings (`⚙️`)** anytime to preview all armor tiers, weapons, HP states (`100%` / `35%` / `15%`), or re-roll your class and goals.

---

## Zero-Config Quick Start (Local Mode)

**No database or API key is required.** Out of the box, Pixel Quest automatically persists state to `.data/local-db.json` and runs in deterministic **Mock GM Mode** so you can test every feature—including onboarding, verification, GM Auto-Appraise, Resource-to-Quest, and HP recovery—immediately.

```bash
# 1. Clone the repository
git clone https://github.com/your-username/gamified-habit-tracker.git
cd gamified-habit-tracker

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** and complete the 30-second Guild Registration to forge your first class and quest board.

---

## Optional Cloud & Live AI Setup (Neon Postgres + Gemini)

To enable cloud database persistence (Vercel serverless-safe, zero local filesystem writes) and real multimodal Gemini verification:

1. Copy the template environment file:
   ```bash
   cp .env.example .env.local
   ```
2. Add your credentials to `.env.local`:
   - `DATABASE_URL` — Create a free Postgres database on [Neon](https://neon.tech) and paste the pooled connection string.
   - `GEMINI_API_KEY` — Create a key in [Google AI Studio](https://aistudio.google.com/apikey) (defaults to `gemini-2.5-flash`; override via `GEMINI_MODEL`).
3. Push the Drizzle schema to Neon:
   ```bash
   npm run db:push
   ```
4. Restart `npm run dev`. Check **Settings (`⚙️`)** to confirm `NEON CLOUD DB` and live Gemini verification are active.

---

## Tech Stack & Project Structure

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5 |
| **Styling & Fonts** | Tailwind CSS 4, `Press Start 2P`, `JetBrains Mono`, `VT323`, Lucide Icons |
| **Database & ORM** | Neon Serverless Postgres (`@neondatabase/serverless`), Drizzle ORM + local `.data/local-db.json` fallback |
| **AI Engine** | Google Gemini SDK (`@google/genai`) with Structured JSON Output + deterministic Mock GM fallback |
| **Graphics** | 100% procedural `36×48` SVG pixel matrices (`shape-rendering="crispEdges"`) + stepped CSS keyframes |

```text
gamified-habit-tracker/
├── app/
│   ├── api/
│   │   ├── appraise-quest/   # POST — AI GM fair difficulty & stat appraisal
│   │   ├── generate-quests/  # POST — Resource-to-Quest multi-draft generator
│   │   ├── onboarding/       # POST — Guild Title & occupation-tailored starter pack
│   │   ├── quests/           # POST (single + batch), PATCH & DELETE /quests/[id]
│   │   ├── state/            # GET hero/quests/logs & PATCH profile/ascension flag
│   │   └── verify-quest/     # POST — Visual, Grounded OCR & Reflection GM verification
│   ├── globals.css           # 16-bit pixel borders, stepped animations & HP pulse FX
│   ├── layout.tsx            # Fonts, dark retro theme & iOS PWA viewport/metadata
│   └── page.tsx              # Server-rendered entry loading initial RPG state
├── components/
│   ├── PixelHeroCard.tsx     # 3:4 procedural SVG renderer + MiniPixelAvatar
│   ├── HabitTrackerApp.tsx   # Mobile 3-tab shell, slim HUD, banners & desktop grid
│   ├── HeroDashboard.tsx     # Detailed HP/XP bars, Streak card & STR/INT/WIS/VIT
│   ├── QuestBoard.tsx        # Active quest cards, period clear stamps & filters
│   ├── QuestModal.tsx        # Manual/GM Auto-Appraise + From Resource (AI) tabs
│   ├── VerifyQuestModal.tsx  # Adaptive multimodal proof submission & draft retention
│   ├── OnboardingModal.tsx   # 2-step 30-second Guild Registration flow
│   ├── SettingsSheet.tsx     # Storage badge, Re-Roll Class & Dev Preview sandbox
│   ├── AdventureLog.tsx      # Natural full-page scrolling verified chronicle
│   ├── LevelUpModal.tsx      # Level-up celebration modal
│   └── AscensionModal.tsx    # Secret endgame milestone celebration
├── db/
│   ├── schema.ts             # Drizzle tables: heroes, quests, quest_logs
│   ├── index.ts              # Neon serverless HTTP client
│   ├── repository.ts         # Unified Neon Postgres / local JSON persistence layer
│   ├── seed-data.ts          # Calibrated starter hero & neutral fallback quests
│   └── seed.ts               # Standalone `npm run db:seed` CLI script
├── lib/
│   ├── pixel-art/            # Modular 36×48 pixel matrices (backgrounds, hero, weapons, fx)
│   ├── gemini.ts             # Gemini structured JSON prompts + Mock GM evaluators
│   ├── rpg.ts                # Linear XP curve, 3-state HP math, tiers & streak logic
│   └── types.ts              # Shared strict TypeScript domain contracts
├── public/
│   ├── manifest.json         # Standalone dark iOS/Android PWA manifest
│   └── icon.svg              # Crisp pixel-art app icon
└── docs/screenshots/         # Portfolio screenshots embedded in this README
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Run the production server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run db:push` | Push Drizzle schema changes to Neon Postgres |
| `npm run db:seed` | Seed an initial hero and starter quests into Neon Postgres |
| `npm run db:studio` | Open Drizzle Studio to inspect your Postgres tables |
