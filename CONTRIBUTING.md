# Contributing to AirAlly

Thank you for your interest in contributing to **AirAlly**! We welcome improvements that enhance reliability, accessibility, code quality, and real-world health impact.

## Development Workflow

### Prerequisites
- Node.js >= 18.0.0 (Node 20 LTS recommended, see `.nvmrc`)
- npm >= 9.0.0

### Setup
```bash
git clone https://github.com/vedant-B22/air-ally.git
cd air-ally
npm install
cp .env.example .env.local
npm run dev
```

### Mandatory Verification Suite
Before opening a PR or submitting changes, ensure all verification gates pass:
```bash
npm run validate
```
This runs:
1. `npm run lint`: Next.js ESLint check with zero errors.
2. `npm run typecheck`: Strict TypeScript checking (`tsc --noEmit`) with `noUncheckedIndexedAccess`.
3. `npm test`: Vitest unit and accessibility tests (`jest-axe`).
4. `npm run build`: Production Next.js build and bundle size verification.

## Coding Standards
- **Component Modularity**: Keep components under 200 lines and single-responsibility. Extract custom hooks for complex logic.
- **Strict Typing**: No `any`, no non-null assertions (`!`), no `@ts-ignore`.
- **Zero Magic Numbers**: Move thresholds and metrics to typed constants in `src/constants/`.
- **Accessibility**: All interactive elements must have minimum 44x44px touch targets, visible focus indicators, and accessible names.
