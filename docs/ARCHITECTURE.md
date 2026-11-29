# AirAlly Architecture & Technical Design

## 1. Architectural Philosophy
AirAlly follows a **hybrid deterministic-generative architecture**:
1. **Deterministic Core (`src/lib/engine`)**: All health risk evaluations, vulnerability multipliers, and exposure calculations run in a fully transparent, zero-dependency, peer-reviewed rules engine. This guarantees immediate, fail-safe recommendations (<10 ms) with zero hallucination.
2. **Generative Layer (`src/lib/gemini`)**: Google Gemini 2.0 Flash synthesizes the structured decision engine output into empathetic, personalized narratives with localized context.
3. **Graceful Fallback**: If network connectivity drops or the AI API times out, the app silently falls back to pre-verified rule templates without breaking the user experience.

---

## 2. Directory Structure & Layer Separation
```
AIRALLY/
├── src/
│   ├── app/                      # Next.js 14 App Router
│   │   ├── api/                  # Secure server-side route handlers
│   │   │   ├── advice/           # Gemini personalized plan generation
│   │   │   ├── aqi/              # Open-Meteo live AQI proxy
│   │   │   ├── chat/             # Grounded air quality QA assistant
│   │   │   └── geocode/          # Debounced city autocomplete
│   │   ├── layout.tsx            # Root layout with accessibility and viewport
│   │   └── page.tsx              # Main orchestrator page (<310 lines)
│   ├── components/               # Presentation layer (split, single-responsibility)
│   │   ├── forecast/             # Forecast table accessible fallback
│   │   ├── location/             # Quick city selection chips
│   │   ├── plan/                 # Routine, indoor hack, and sustainable cards
│   │   ├── profile/              # Household, commute, and housing form sections
│   │   └── *.tsx                 # Core UI components
│   ├── constants/                # Immutable benchmarks, myths, AQI scales, demo data
│   ├── hooks/                    # Reusable React state & sync hooks
│   │   ├── useAirQuality.ts      # AQI polling, geolocation, demo mode toggle
│   │   ├── useExposureScore.ts   # Live personal exposure score math & persistence
│   │   └── useProfile.ts         # User profile state & localStorage sync
│   ├── lib/                      # Pure business logic & client services
│   │   ├── aqi/                  # Open-Meteo client, cache, and geocoding
│   │   ├── engine/               # Decision engine, rules table, exposure calculator
│   │   ├── gemini/               # Gemini 2.0 Flash service wrapper
│   │   ├── i18n/                 # English and Hindi dictionary parity
│   │   ├── security/             # Token-bucket rate limiter & security utils
│   │   ├── errors.ts             # Typed application errors
│   │   ├── logger.ts             # Centralized structured logger
│   │   └── result.ts             # Functional Result pattern (ok, err)
│   └── types/                    # Strict TypeScript data contracts
└── docs/                         # Engineering documentation & demo walkthrough
```

---

## 3. Data Flow Diagram
```
[User Interface]
       │
       ▼
[Custom Hooks: useAirQuality, useProfile, useExposureScore]
       │
       ├───► [LocalStorage: Profile & Committed Actions (No Account Needed)]
       │
       ▼
[Deterministic Decision Engine] ──► [Exposure Calculator]
       │                                     │
       ▼                                     ▼
[Structured Action Plan]             [Live Personal Exposure Score]
       │
       ▼
[POST /api/advice (Server Only)]
       │
       ▼
[Gemini 2.0 Flash API] ──(Network Failure Fallback)──► [Deterministic Rules]
       │
       ▼
[Personalized Clean-Air Plan]
```

---

## 4. Security & Privacy Guarantees
- **No Secret Leaks**: `process.env.GEMINI_API_KEY` is accessed exclusively on server routes (`/api/advice`, `/api/chat`). Zero exposure in client bundles.
- **Rate Limiting**: Sliding-window rate limiter on all public API endpoints prevents DoS.
- **Zero Account Footprint**: No database, no user tracking, no third-party cookies. All user preferences remain on local device storage and can be erased in 1 click.
