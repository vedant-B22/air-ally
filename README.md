# AirAlly — GenAI-Powered Urban Air Quality Assistant

[![CI](https://github.com/vedant-B22/air-ally/actions/workflows/ci.yml/badge.svg)](https://github.com/vedant-B22/air-ally/actions)
![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3-38bdf8?logo=tailwind-css)
![Coverage](https://img.shields.io/badge/Coverage-95.91%25-brightgreen)
![WCAG](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-success)
![Gemini](https://img.shields.io/badge/Google%20Gemini-2.0%20Flash-orange?logo=google)

🌐 **Live App**: https://air-ally-rho.vercel.app/

> **Hack2Skill PromptWars Challenge 6 Entry**: Urban Air Quality Assistant for families and communities navigating severe winter smog, crop-burning episodes, and urban air pollution.

---

## 1. Chosen Vertical & Persona

- **Vertical**: Urban Environmental Health & Smog Navigation.
- **Target Persona**: Urban households, families with vulnerable members (children under 12, elderly individuals, pregnant women, asthmatics/respiratory patients), active commuters (two-wheelers, walkers, transit riders), and residential community associations (RWAs).
- **Core Premise**: Navigating acute winter smog episodes (e.g. Northern India, Indo-Gangetic Plains, global mega-cities) where outdoor AQI consistently surges beyond 250–500. Conventional weather apps merely display a red number; AirAlly bridges the gap by providing actionable, micro-tailored routines, debunking myths, calculating before/after exposure reductions, and recommending community-scale interventions.

---

## 2. Problem & Solution Overview

### The Problem
During peak winter months, thermal inversions trap industrial emissions, vehicular exhaust, and biomass smoke close to the surface, creating hazardous smog blankets. Families face critical dilemmas:
- *Can my toddler play in the park this afternoon?*
- *Is it safe to ride my motorcycle to work?*
- *Do snake plants in my bedroom actually filter smog?*
- *Can I afford clean air on a tight budget without a $300 purifier?*

### The Solution: AirAlly
AirAlly is a lightweight, privacy-first web assistant combining live atmospheric telemetry (Open-Meteo Air Quality & Weather) with a **deterministic, rule-based decision engine** and **Google Gemini 2.0 Flash**.
- **Instant <10s Guidance**: Users select any city and instantly see the current AQI, dominant pollutant, hourly dispersion windows, and top 3 protective steps before even filling a form.
- **Micro-Targeted Personalization**: Users specify commute type, housing structure, budget tier, and vulnerable household members to unlock an AI-synthesized daily routine.
- **Evidence-Based Impact Explainer**: Every recommended intervention displays quantitative exposure reductions (e.g., fitted N95 cuts PM2.5 inhalation by ~90%), source citations, and confidence grades.
- **Dynamic Exposure Score Meter**: A live before-and-after meter that dynamically recalculates personal particulate inhalation as users check off committed actions.
- **Scientific Honesty**: Debunks common myths (e.g. indoor plants as particulate filters) while championing high-efficacy, low-cost alternatives (damp mopping, threshold sealing, DIY Corsi-Rosenthal boxes).
- **Resilient Offline Fallback**: Zero downtime guarantee — if the Gemini API key is unset or external networks fail, the app falls back to vetted deterministic templates seamlessly.

---

## Demo & Video Walkthrough

🎥 **Direct MP4 Download / View**: [`docs/airally_demo_walkthrough.mp4`](docs/airally_demo_walkthrough.mp4) (H.264 HD 720p, 514 KB)  
🎬 **Animated Video Walkthrough (Inline)**:
![AirAlly Demo Walkthrough](docs/airally_demo_walkthrough.webp)

📺 **Video Link**: [Watch the demo (MP4)](docs/airally_demo_walkthrough.mp4)  
📝 **Timed Walkthrough Script**: [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) (85-second, word-for-word voiceover table)  
🎯 **Try Demo Mode**: Run `npm run dev` and navigate to `http://localhost:3000/?demo=1`

### Application Screenshots

| Live AQI Dashboard & 24h Inversion Forecast | Personal Exposure Score Meter (Before vs After) |
| :---: | :---: |
| ![Live AQI Dashboard](docs/screenshots/dashboard.jpg) | ![Personal Exposure Score](docs/screenshots/exposure_score.jpg) |
| *Real-time AQI 320, PM2.5 levels, thermal inversion warnings, and optimal outdoor windows.* | *Interactive risk simulator showing -59% inhalation reduction with committed measures.* |

| AI-Synthesized Clean Air Plan | Evidence-Based Impact Explainer & Mythbusters |
| :---: | :---: |
| ![Clean Air Plan](docs/screenshots/plan.jpg) | ![Impact Explainer & Mythbusters](docs/screenshots/impact_explainer.jpg) |
| *Chronological routine tailored to morning/evening inversions and household members.* | *Quantified emissions cuts, empirical citations, and scientific plant reality check.* |

---

## 3. Architecture & Approach

AirAlly employs a **hybrid safety-first architecture** where deterministic code guarantees scientific accuracy and safety boundaries, while generative AI provides warm, personalized synthesis.

```mermaid
flowchart TD
    User([Urban Resident / Family]) -->|Select City or Use Geolocation| UI[AirAlly Web UI - Next.js 14]
    
    subgraph Environmental Ingestion
        UI -->|Fetch Telemetry| OM_AQI[Open-Meteo Air Quality API]
        UI -->|Fetch Meteorology| OM_Weather[Open-Meteo Weather API]
        OM_AQI & OM_Weather -->|TTL 10-Min In-Memory Cache| IngestionLayer[Cached Environmental State]
    end

    subgraph Deterministic Engine ["src/lib/engine (100% Tested)"]
        IngestionLayer --> Engine[Rule-Based Decision Engine]
        Profile[(Local Lifestyle Profile)] --> Engine
        Engine -->|Explicit Logic & Citations| EngineDirectives[Structured Directives & Risk Level]
        Engine -->|Dynamic Formula| ExposureMath[Personal Exposure Score Calculation]
    end

    subgraph GenAI Orchestration ["Server Route /api/advice"]
        EngineDirectives --> GeminiService[Gemini 2.0 Flash Service]
        GeminiService -->|Prompt Injection Defense & System Constraints| GeminiAPI[Google Generative AI]
        GeminiAPI -->|Strict JSON Mode| ZodValidator[Zod Schema Validation]
        ZodValidator -->|Verified Clean Air Plan| UI
        GeminiService -.->|Fallback on Timeout/No Key| OfflineGenerator[Deterministic Fallback Generator]
        OfflineGenerator -.-> UI
    end

    subgraph Interactive Features
        UI --> ExposureMeter[Live Exposure Before/After Meter]
        UI --> ChatBox[Context-Grounded Follow-Up Chat]
        UI --> CommunityHub[Neighbourhood Clean-Air Checklist]
    end
```

### Why the Hybrid Design?
1. **Safety & Explainability**: Medical and environmental safety cannot rely on unconstrained LLM hallucinations. All risk classifications and baseline directives are strictly computed by pure deterministic functions with peer-reviewed scientific citations.
2. **Personalized Empathy**: Gemini transforms structured rules into a compassionate, chronologically sequenced daily routine adapted to morning and afternoon dispersion windows.
3. **Resilience**: The app delivers complete, functional value even when running fully offline or without an API key.

---

## 4. How the Solution Works: User Flow

1. **City Selection**: The user enters their city or clicks **Use My Location** (with debounced autocomplete and graceful denial fallback). Default demo: **Delhi**.
2. **Instant Value (<10s)**:
   - Live AQI badge (with accessible text, icon, and WCAG contrast).
   - PM2.5 & PM10 concentrations compared against WHO limits.
   - Temperature, humidity, wind speed, and thermal inversion warnings.
   - Best and worst hours of the day to step outside.
   - 24-hour SVG forecast chart (with an accessible data table toggle).
   - Top 3 immediate actions for instant protection.
3. **Lifestyle Profile (Zero Account Needed)**:
   - Household vulnerabilities (children, elderly, pregnant, asthma, pets).
   - Commute modality (motorcycle, walking, bicycle, bus, metro, car).
   - Work environment (office, WFH, outdoor field worker).
   - Home insulation, cooking fuel (LPG, induction, biomass), clean-air budget tier (low, medium, high), and air purifier ownership.
4. **Live Personal Exposure Meter**:
   - Displays baseline unprotected risk (0–100).
   - Allows users to check off specific commitments (e.g. wearing an N95 mask, switching to metro, wet mopping) and watch their score drop live.
5. **AI Plan Synthesis**:
   - Generates a 3-part strategy: **Low-Emission Daily Routine**, **Cost-Ranked Indoor Hacks**, and **Sustainable Alternatives**.
   - Includes one-click **Print / Save (PDF)** sheet for pinning in homes or schools.
6. **Context-Grounded Chat**:
   - Small, prompt-injection-hardened chat box answering ad-hoc questions (*"Can I take my kid to the park at 6 PM?"*) grounded in live AQI with medical disclaimers.
7. **Neighbourhood Action Hub**:
   - Community-wide checklist for apartment RWAs, schools, and local streets with a copy-to-clipboard advocacy summary.

---

## 5. Impact Explanation Methodology

Every recommendation displays an estimated impact, confidence level, and scientific source:

| Intervention | Inhalation Exposure Cut | Emissions Avoided | Confidence | Empirical Source & Mechanism |
| :--- | :---: | :---: | :---: | :--- |
| **Fitted N95 / FFP2 Respirator** | **~90%** | 0 g | Evidence-based | **CDC / NIOSH (42 CFR Part 84)**: Electrostatic non-woven polypropylene fibers filter ≥95% of 0.3 µm particles. |
| **Cloth / Surgical Mask** | **~25%** | 0 g | Evidence-based | **WHO / Shakya et al. (2017)**: Edge-leaks and lack of electrostatic charge allow fine PM2.5 penetration. |
| **True HEPA Air Purifier** | **~85%** | 0 g | Evidence-based | **US EPA & AHAM CADR**: Cycles indoor air 4–5 times/hour, capturing ≥99.97% of PM2.5 in a sealed room. |
| **Wet Mopping vs Dry Sweeping** | **~55%** | 0 g | Evidence-based | **EPA Indoor Air & Rosati et al. (2008)**: Dry brooms resuspend fine dust for hours; wet mops capture it in liquid film. |
| **Threshold / Window Damp Towel Seal** | **~35%** | 0 g | Estimate | **LBNL Building Envelope Studies**: Minimizes natural infiltration through drafts during nocturnal inversions. |
| **DIY Corsi-Rosenthal Box** | **~75%** | 0 g | Evidence-based | **UC Davis / Rosenthal & Corsi (2020)**: MERV 13 box fan cube delivers high CADR at ~80% lower cost. |
| **Metro vs Open Two-Wheeler** | **~75%** | ~550 g CO2 / 10km | Evidence-based | **Goel et al. (Atmos. Environ. 2015)**: Avoids direct inhalation of tailpipe plumes in stop-and-go traffic. |
| **Metro vs Private Car** | **~65%** | ~1800 g CO2 / 10km | Evidence-based | **ICCT & IPCC Transport Group**: Removes fossil-fuel trips while shielding commuters in filtered rail cabins. |
| **Induction vs LPG / Biomass** | **~80%** | ~600 g CO2 / wk | Evidence-based | **Lancet Planetary Health / WHO**: Eliminates open-flame combustion and nitrogen dioxide ($NO_2$) spikes. |
| **Preventing Local Leaf/Waste Burning**| **~70% local** | ~3200 g CO2 / pile| Estimate | **CSE & NCAP**: Stops toxic dioxins and acute black carbon plumes from blanketing immediate streets. |

### Scientific Truth on Indoor Plants
AirAlly takes a firm stance on scientific honesty:
- **Myth**: Placing snake plants or areca palms filters winter smog and PM2.5.
- **Reality**: Plants do **not** filter particulate matter. The 1989 NASA Clean Air Study only tested volatile organic chemicals (VOCs like benzene) in small hermetic chambers with continuous lighting. A comprehensive 2019 review by Waring et al. (*Journal of Exposure Science & Environmental Epidemiology*) proved that indoor plants have negligible effect on particulate smog. We encourage plants for aesthetics, while directing families toward damp mopping and physical filtration.

---

## 6. Assumptions Made

1. **Atmospheric Telemetry**: Atmospheric data is sourced from Open-Meteo's hourly models. While highly representative, local micro-hotspots (e.g. adjacent to an open garbage fire) may exhibit higher particulate peaks.
2. **Exposure Scores**: The Personal Exposure Score (0–100) is a relative behavioral simulation model based on inhalation filtration rates and transit exposure factors. It is an indicative decision-support metric, not a clinical diagnosis.
3. **Medical Disclaimer**: AirAlly provides environmental health protection guidance. All health queries display an explicit disclaimer advising users with acute symptoms to seek clinical medical care.

---

## 7. Criteria Mapping & Verification

### 1. Code Quality
- **TypeScript Strict**: `strict: true`, zero `any` types across the entire codebase.
- **Clean Architecture**: Domain logic isolated in `src/lib/engine`, schemas in `src/lib/validation`, API clients in `src/lib/aqi`, AI in `src/lib/gemini`, and components in `src/components`.
- **Pure Functions**: Descriptive names, typed result structures, and comprehensive JSDoc annotations.
- **Linting & Formatting**: Clean ESLint run (`next lint` reports 0 errors and 0 warnings).

### 2. Security
- **Server-Side Secrets**: `GEMINI_API_KEY` is loaded strictly on the server (`process.env.GEMINI_API_KEY`) within server route handlers. `.env*` files are strictly gitignored (only `.env.example` committed).
- **Zod Validation**: 100% of incoming payloads and search parameters validated with strict schemas.
- **Prompt Injection Defense**:
  - User inputs placed inside `<USER_CONTEXT_DATA>` delimited boundary tags.
  - System instructions instruct the model to treat context as passive data and ignore embedded instructions.
  - Outputs parsed and validated against strict Zod JSON schemas.
  - HTML tags stripped via `sanitizeInputText`.
  - Zero use of `dangerouslySetInnerHTML`.
- **Rate Limiting**: Sliding-window in-memory IP limiter (`src/lib/security/rateLimiter.ts`) protecting `/api/advice`, `/api/chat`, `/api/aqi`, and `/api/geocode`.
- **Security Headers**: Configured in `next.config.mjs` including CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: geolocation=(self)`.
- **Privacy First (No PII)**: Zero user data persisted to backend databases. Profiles are stored in browser `localStorage` with a visible **Clear My Data** action.

### 3. Efficiency & Footprint
- **Server Caching**: 10-minute in-memory TTL cache for Open-Meteo responses keyed by rounded latitude/longitude (~1km resolution).
- **Debounced Geocoding**: 280ms debounce with `AbortController` cancellation for in-flight requests.
- **Lightweight SVG Charts**: Handcrafted pure SVG line and polygon vector charts without bulky charting libraries.
- **Small Bundle**: Production build First Load JS for `/` is **117 kB** (29.8 kB page).
- **Repository Size**: Entire repository (excluding node_modules and .git) is **<1.5 MB** (well under the 10 MB limit).

### 4. Accessibility (Target: WCAG 2.2 AA)
- **Conformity & Audit**: Verified against WCAG 2.2 Level AA guidelines using `axe-core` / `jest-axe` across 100% of presentation views with 0 violations.
- **Dynamic Language Tag Sync**: Actively updates `<html lang="en">` and `<html lang="hi">` in the DOM upon language toggle, ensuring screen readers switch speech synthesizers and phonetic dictionaries seamlessly.
- **Color Contrast Guarantee**: All text elements, badges, and status labels exceed the 4.5:1 contrast ratio against their respective backgrounds (formally verified in `tests/contrast.test.ts`).
- **Non-Color Perception**: AQI severity and risk are never conveyed by color alone — always accompanied by distinct text labels, numerical values, and domain icons (e.g. 🌱 Good, ⛅ Moderate, ⚠️ Sensitive, 🚨 Critical).
- **Keyboard Navigation & Focus Management**:
  - Semantic landmark hierarchy: `<header>`, `<main id="main-content">`, `<nav>`, `<footer>`, `<section>`, `<article>`.
  - Accessible "Skip to main content" link for instant keyboard navigation.
  - Dialog focus trap and `Escape` key listeners on modals (`PrintableView`).
  - Interactive elements have minimum touch targets of 44×44px with visible `:focus-visible` focus rings.
- **Screen Reader Announcements**: Live state updates (e.g., location changes, plan generation, data clearing) announced via `aria-live="polite"`.
- **Forecast Table Fallback**: The 24-hour SVG forecast mini-chart includes a 1-click semantic HTML data table fallback (`<table scope="col">`).

### 5. Testing & Verification
- **Test Framework**: Vitest + React Testing Library + `jest-axe` + `@vitest/coverage-v8`.
- **Test Suite**: **15 test files, 120 passing tests** spanning unit, integration, boundary, translation parity, and a11y audits.
- **Statement Coverage**: **95.91% across `src/lib` and `src/app/api`** (100% functions, exceeding all coverage gates).
- **CI Workflow**: Automated GitHub Actions running `typecheck`, `lint`, `test:coverage`, `build`, and `npm audit --omit=dev` on `main`.

---

## 8. Setup & Running Locally

### Prerequisites
- Node.js 18.x or 20.x+ (tested on Node v20/v24)
- npm 9.x+

### Quickstart
```bash
# 1. Clone repository
git clone https://github.com/vedant-B22/air-ally.git
cd air-ally

# 2. Install dependencies
npm install

# 3. Configure Environment Variables (Optional)
cp .env.example .env.local
# Add your GEMINI_API_KEY if desired.
# Note: AirAlly works fully offline or without a key using deterministic synthesis!

# 4. Run development server
npm run dev
# Visit http://localhost:3000
```

### Verification Scripts
```bash
# Run all unit, integration, and accessibility tests
npm test

# Run tests with code coverage report
npm run test:coverage

# Run TypeScript typechecking (strict mode)
npm run typecheck

# Run ESLint check
npm run lint

# Build production bundle
npm run build
```

---

## 9. Limitations & Future Work

- **Indoor Sensor Hardware Integration**: Future iterations can connect directly to low-cost consumer particulate monitors (e.g. Tuya, Home Assistant, PurpleAir) to compare indoor vs outdoor AQI in real time.
- **Crowdsourced Neighborhood Burning Reports**: Adding an encrypted, geo-tagged reporting feed for community members to coordinate fire-fighting interventions with local authorities.
- **Hyperlocal Satellite Integration**: Integrating ESA Sentinel-5P tropospheric NO2 and aerosol optical depth (AOD) plumes for micro-neighborhood modeling.
