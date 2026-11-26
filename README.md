# AirAlly — GenAI-Powered Urban Air Quality Assistant

> **Hack2Skill PromptWars Challenge 6**: Urban Air Quality Assistant for families and communities navigating severe winter smog and urban air pollution.

AirAlly is an intelligent, privacy-first, accessible web application designed to help urban households navigate toxic smog episodes. It pairs live atmospheric data (Open-Meteo Air Quality & Weather) with a deterministic, scientifically grounded risk engine and Google Gemini GenAI to produce hyper-tailored, low-emission daily routines, indoor air quality hacks, and sustainable community actions.

---

## Architecture Overview

AirAlly employs a **hybrid safety-first architecture**:
1. **Deterministic Decision Engine**: Evaluates air quality thresholds, weather parameters, and household vulnerability profiles to compute risk categories, exposure indices, and mandatory safety actions.
2. **GenAI Layer (Google Gemini 2.0 Flash)**: Synthesizes structured engine parameters into empathetic, context-aware routines and hacks while strictly adhering to safety rules.
3. **Resilient Offline Fallback**: If the Gemini API key is missing, network is down, or quota is exhausted, AirAlly automatically falls back to curated deterministic templates — ensuring zero downtime.

```mermaid
flowchart TD
    User([User in Urban Center]) -->|Select City / Geo| UI[AirAlly Web UI]
    UI -->|Fetch Environmental Data| API_Env[Open-Meteo Air & Weather API]
    API_Env -->|AQI, PM2.5, NO2, Wind, Temp| Engine[Deterministic Decision Engine]
    UI -->|Household Profile: Kids, Elderly, Commute, Budget| Engine
    Engine -->|Structured Risk & Action Directives| GenAI[/api/advice - Gemini 2.0 Flash]
    GenAI -->|Strict JSON Schema Validation| UI
    Engine -.->|Instant Fallback if Offline/No Key| UI
    UI -->|Action Commitments| ExposureScore[Live Personal Exposure Score]
```

---

## Key Features

- **Live Multi-Pollutant Dashboard**: Real-time US AQI, PM2.5, PM10, NO2, O3, temperature, humidity, wind speed, and an accessible 24-hour SVG forecast chart highlighting best/worst hours to step outside.
- **Micro-Targeted Lifestyle Profiling**: Fast, zero-account profile capturing vulnerable family members (infants, elderly, asthma), commute modality, home insulation, air purifier availability, cooking fuel, and budget tier.
- **Evidence-Based Impact Explainer**: Every recommended intervention quantifies emission reductions and personal exposure mitigation (e.g., fitted N95 mask reducing PM2.5 inhalation by ~90%), with documented citations and confidence grades.
- **Interactive Exposure Score**: A dynamic before/after meter that recalculates personal inhalation risk as users commit to specific daily actions.
- **Context-Grounded Follow-Up Chat**: Instant contextual answers to urgent questions (e.g., *"Is it safe to take my toddler to the park at 5 PM?"*) with strict medical disclaimers and prompt injection barriers.
- **Neighbourhood Clean-Air Action Hub**: Community-wide collective action checklist for apartment complexes, schools, and local streets with copy-to-clipboard advocacy messages.

---

## Technology Stack

- **Framework**: Next.js 14 (App Router) + React 18 + TypeScript (strict mode)
- **Styling**: Tailwind CSS (calm clean-air palette, light/dark mode, WCAG 2.2 AA compliant contrast)
- **GenAI**: Google Gemini API (`gemini-2.0-flash`) via `@google/generative-ai` with structured JSON schema
- **Atmospheric Data**: Open-Meteo Air Quality & Geocoding APIs (free, no auth required, server-cached)
- **Validation**: Zod schema validation on client and server boundaries
- **Testing**: Vitest + React Testing Library + `jest-axe` for automated accessibility audits
- **Bundle**: Ultralight footprint (<10 MB repository, zero external chart libraries, pure SVG)

---

## Evaluation Criteria Mapping

### 1. Code Quality
- Strict TypeScript (`noImplicitAny`, strict null checks, exhaustive matching).
- Pure domain logic isolated in `src/lib/engine`, decoupled from presentation and frameworks.
- Zero dead code, explicit JSDoc descriptions, and typed Result/error boundaries.

### 2. Security
- API keys kept strictly server-side (`process.env.GEMINI_API_KEY`).
- Zero PII collected or stored remotely; user profile persisted strictly in browser local storage with one-click data purge.
- Defense against prompt injection: strict JSON schema parsing, boundary delimitations, user text sanitization, and text-only rendering (no `dangerouslySetInnerHTML`).
- Strict HTTP Security Headers: Content Security Policy (CSP), X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, Permissions-Policy.
- In-memory rate limiting on `/api/*` endpoints to thwart denial-of-service abuse.

### 3. Efficiency
- 10-minute server-side in-memory cache for Open-Meteo atmospheric responses keyed by rounded coordinates.
- Debounced geocoding search with `AbortController` cancellation for in-flight keystrokes.
- Zero heavyweight charting libraries; high-performance pure SVG vector charts.
- Repository footprint strictly maintained under 10 MB with system font stacks.

### 4. Accessibility (WCAG 2.2 AA Target)
- Semantic HTML landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`, `<section>`).
- AQI categories never conveyed solely by color — always accompanied by high-contrast typography, text badges, and icons.
- Keyboard navigation with visible focus rings (`:focus-visible`), skip-to-content links, and zero keyboard traps.
- ARIA live announcements for dynamic data updates, form error bindings via `aria-describedby`, and accessible SVG charts with data table fallbacks.
- Automated a11y regression testing via `jest-axe`.

### 5. Testing
- Exhaustive unit tests for the deterministic decision engine covering every threshold, vulnerable condition, and edge case.
- Unit tests for exposure calculations, AQI category mappings, and Zod schemas.
- Mocked API route tests simulating network timeouts, corrupted Gemini JSON payloads, and rate limits.
- Automated CI pipeline on GitHub Actions verifying typecheck, linting, and vitest runs on push to `main`.

### 6. Problem Statement Alignment
- Tackles severe winter urban smog and localized biomass/crop-burning pollution episodes.
- Delivers practical, tiered routines for low, medium, and high-budget urban households.
- Debunks ineffective myths (e.g. indoor plants as smog filters) while empowering actionable community intervention.

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v20/v24)
- npm 9+

### Installation & Run
```bash
# 1. Clone repository
git clone https://github.com/your-org/airally.git
cd airally

# 2. Install dependencies
npm install

# 3. Configure Environment Variables (Optional)
cp .env.example .env.local
# Edit .env.local and insert your GEMINI_API_KEY if available.
# Note: AirAlly runs seamlessly with or without a Gemini API key.

# 4. Start local development server
npm run dev

# 5. Open http://localhost:3000 in your browser
```

### Running Tests & Quality Checks
```bash
# Run unit & accessibility tests
npm test

# Run TypeScript typechecking
npm run typecheck

# Run ESLint
npm run lint
```
