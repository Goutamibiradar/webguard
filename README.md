# WebGuard — AI-Powered Website Permission and Privacy Awareness System

> **"Know what a website asks before you allow it"**

WebGuard is a responsive full-stack web application built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, and **Recharts**. Users enter any public website URL, and WebGuard inspects its **HTTP security headers server-side** (avoiding CORS issues), parses web manifest and script hints, computes a weighted **0–100 privacy risk score**, and presents clear **AI-style explanations** and **safety recommendations**.

---

## Academic Project Credits

- **Institution:** Bapuji Institute of Engineering and Technology
- **Department:** Department of Computer Science and Engineering (Dept. of CSE)
- **Project Guide:** Prof. Archana T Chawhan
- **Team Members:**
  - Deeksha V M
  - Doddabasamma
  - Goutami P Biradar
  - Sourab M Samalad

---

## Key Features

- **Landing Page (`/`)**: Hero banner, tagline, CTA button, live preview card, 4 core feature cards, transparent scoring breakdown, and academic footer.
- **Analysis Page (`/analyze`)**: URL/domain validator with SSRF guards, quick-try demo presets, and an animated 4-step scanning pipeline (`Fetching HTTP headers → Checking manifest → Analyzing scripts → Generating AI report`).
- **Results Page (`/results/[id]`)**:
  - Animated circular risk gauge (0–100) with Low (0–30), Medium (31–60), and High (61+) badges
  - Clear **Demo Analysis** badge (and **Fallback Headers** tag when offline/blocked)
  - Detected Permissions table: **Location**, **Camera**, **Microphone**, **Notifications** with plain-language explanations
  - Security Headers checklist: **HTTPS**, **HSTS**, **CSP**, **X-Frame-Options**, **X-Content-Type-Options**, **Referrer-Policy**
  - Web App Manifest summary & Static Script Indicators
  - **AI Insight** summary card (3–5 sentences)
  - Actionable safety recommendations, Copy Summary, and Export JSON buttons
- **Dashboard (`/dashboard`)**:
  - KPI stat cards: Total Scans, Average Risk Score, High-Risk Sites, Most Requested Permission
  - Recharts Bar Chart (permission frequency) & Pie Chart (risk-level distribution)
  - Interactive Recent Scans table linked to each report (pre-seeded with sample scans for immediate presentation readiness)
- **About Page (`/about`)**: Problem statement, objectives, literature survey (Harbach 2024, Nomoto 2023, Kim & Lee 2023, Nguyen & Stock 2025), animated methodology diagram, conclusion, and references.

---

## Risk Scoring Model

| Indicator | Weight |
| --- | --- |
| Camera permission requested | `+30` |
| Microphone permission requested | `+30` |
| Location permission requested | `+25` |
| Notifications permission requested | `+15` |
| Each missing HTTP security header (out of 6) | `+10` |
| No HTTPS (unencrypted HTTP) | **Minimum High Risk** (`>= 65`, forced `High` badge) |

- Raw scores above 100 are capped at `100` (with the raw total displayed transparently).
- Risk tiers: **Low (0–30)**, **Medium (31–60)**, **High (61+)**.

> **Demo Note:** Live HTTP security headers are fetched server-side from the target website. If a site blocks automated requests or the environment is offline, WebGuard gracefully falls back to deterministic mock headers. Browser permissions and static script indicators are deterministically seeded by the SHA-256 hash of the normalized domain so repeated scans of the same URL produce consistent results during presentations.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons
- **Backend:** Next.js API Routes (`POST /api/scan`, `GET /api/scans`, `GET/DELETE /api/scans/[id]`)
- **Storage:** File-backed JSON store (`./data/scans.json`) with in-memory fallback and pre-seeded demo data

---

## Project Structure

```text
webguard/
├── .env.example
├── .gitignore
├── README.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── globals.css
    │   ├── page.tsx                  # Landing page
    │   ├── analyze/page.tsx          # URL scanner & animated pipeline
    │   ├── results/page.tsx          # Redirects to latest scan report
    │   ├── results/[id]/page.tsx     # Detailed scan report page
    │   ├── dashboard/page.tsx        # Stats, charts & scan history
    │   ├── about/page.tsx            # Problem, survey, methodology
    │   └── api/
    │       ├── scan/route.ts         # POST /api/scan
    │       └── scans/
    │           ├── route.ts          # GET /api/scans
    │           └── [id]/route.ts     # GET / DELETE /api/scans/[id]
    ├── components/
    │   ├── BackgroundEffects.tsx
    │   ├── DashboardCharts.tsx
    │   ├── Footer.tsx
    │   ├── MethodologyDiagram.tsx
    │   ├── Navbar.tsx
    │   ├── PermissionIcon.tsx
    │   ├── RiskGauge.tsx
    │   └── ScanningOverlay.tsx
    └── lib/
        ├── analyzer.ts               # Header fetching, hash seeding, scoring, AI text
        ├── store.ts                  # JSON store, demo seed data, dashboard stats
        ├── types.ts                  # Shared TypeScript interfaces
        └── url-validator.ts          # URL normalization & SSRF checks
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment (optional)

Copy `.env.example` to `.env.local` if you want to customize timeout or offline demo mode:

```bash
cp .env.example .env.local
```

Available variables:
- `WEBGUARD_FETCH_TIMEOUT_MS` — Server fetch timeout in milliseconds (default: `6000`)
- `WEBGUARD_OFFLINE_DEMO_MODE` — Set to `true` to skip outbound HTTP requests and use deterministic mock headers (great for offline classroom demos)
- `WEBGUARD_DATA_FILE` — Optional custom path for persisted scan history JSON (default: `./data/scans.json`)

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production build

```bash
npm run build
npm run start
```
