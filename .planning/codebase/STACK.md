# Technology Stack

**Analysis Date:** Sat Jan 24 2026

## Languages

**Primary:**
- TypeScript 5 - Used for all application logic and components.

**Secondary:**
- JavaScript - Implicitly used in some Next.js/React aspects, but primarily TypeScript.

## Runtime

**Environment:**
- Node.js (implied by Next.js)

**Package Manager:**
- npm 16.1.4 (Inferred from package.json)
- Lockfile: present (`package-lock.json` implied by `npm`, though not explicitly listed in file discovery, standard for npm projects)

## Frameworks

**Core:**
- Next.js 14 - Used for routing (App Router) and server/client component rendering.
- React 18 - Underlying component library.

**Testing:**
- Not detected (No explicit testing framework/config like Jest or Vitest found in initial exploration)

**Build/Dev:**
- Tailwind CSS 3.4.17 - Used for styling.

## Key Dependencies

**Critical:**
- `next` (14.2.35) - Core framework dependency.

**Infrastructure:**
- Not detected (No external service SDKs/clients discovered in initial file scan, e.g., AWS, Stripe, etc.)

## Configuration

**Environment:**
- Managed via `.env.local` (standard Next.js pattern, inferred from `CLAUDE.md`).
- Configuration values are accessed via `process.env.VARIABLE_NAME` or `NEXT_PUBLIC_...`.

**Build:**
- `tsconfig.json` (Not explicitly read, but assumed for TypeScript projects).

## Platform Requirements

**Development:**
- Node.js environment capable of running Next.js.

**Production:**
- Vercel (inferred from `CLAUDE.md`).

---

*Stack analysis: Sat Jan 24 2026*
```