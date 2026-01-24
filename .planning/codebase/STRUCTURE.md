# Codebase Structure

**Analysis Date:** 2026-01-24

## Directory Layout

```
/home/isaac/hack-to-the-future/
├── src/
│   ├── app/                # Next.js App Router structure
│   │   ├── game/           # Specific game route
│   │   │   └── page.tsx    # The main game interface (entry point)
│   │   ├── api/            # (Empty/Unused)
│   │   ├── globals.css     # Global styles (likely Tailwind setup)
│   │   ├── layout.tsx      # Root layout component
│   │   └── page.tsx        # Root page component (landing page)
│   ├── components/
│   │   ├── game/           # Core game visual/logic components
│   │   │   ├── Explosion.tsx
│   │   │   ├── FallingObject.tsx
│   │   │   ├── FactLabel.tsx
│   │   │   ├── GameBackground.tsx
│   │   │   ├── Lives.tsx
│   │   │   ├── PersonCard.tsx
│   │   │   ├── Player.tsx
│   │   │   ├── Sprite.tsx  # Asset wrapper
│   │   │   └── index.ts    # Barrel file for game components
│   │   └── ui/             # Generic UI components
│   │       └── Button.tsx  # Reusable button
│   ├── lib/                # Utilities and configuration modules
│   │   ├── assets.ts       # Game config (speeds, dimensions, asset paths)
│   │   ├── gameData.ts     # Hardcoded game content (people, facts)
│   │   └── utils.ts        # Generic utilities (e.g., cn function)
│   └── types/              # TypeScript definitions
│       └── index.ts        # Core game types (FactColor, Person, etc.)
├── .env.local              # (Not present, expected for secrets)
├── package.json
└── ...
```

## Directory Purposes

**`src/app/`:**
- Purpose: Defines the application routes using the Next.js App Router pattern.
- Contains: Layouts, pages (`page.tsx`), and the main entry point for the game (`src/app/game/page.tsx`).
- Key files: `src/app/layout.tsx`, `src/app/game/page.tsx`.

**`src/components/game/`:**
- Purpose: Holds all React components specific to rendering and managing the game simulation.
- Contains: Game entities (`Player.tsx`, `FallingObject.tsx`), visual feedback (`Explosion.tsx`), and UI elements related to the game panel (`PersonCard.tsx`).
- Key files: `src/components/game/Player.tsx`, `src/components/game/FallingObject.tsx`.

**`src/components/ui/`:**
- Purpose: Generic, style-agnostic, reusable UI primitives.
- Contains: Simple components like `Button.tsx`.
- Key files: `src/components/ui/Button.tsx`.

**`src/lib/`:**
- Purpose: Central repository for game logic configuration, utilities, and static data loaders.
- Contains: Asset paths/configs (`assets.ts`), game content (`gameData.ts`), and general helpers (`utils.ts`).
- Key files: `src/lib/gameData.ts` (source of all game facts).

**`src/types/`:**
- Purpose: Houses all shared TypeScript interface and type definitions for data consistency.
- Contains: Interfaces for `Person`, `Fact`, and type enums like `FactColor`.
- Key files: `src/types/index.ts`.

## Key File Locations

**Entry Points:**
- `src/app/game/page.tsx`: Starts the game loop.
- `src/app/page.tsx`: Application landing page.

**Configuration:**
- `src/lib/assets.ts`: Houses constants for game speed, spawn rates, and asset file paths/dimensions.
- `src/lib/gameData.ts`: Contains the main dataset of people and decoy facts.

**Core Logic:**
- `src/app/game/page.tsx`: Contains the majority of the client-side game engine logic (collision, loop management).

**Testing:**
- No dedicated test files (`*.test.tsx` or `*.spec.tsx`) were found in the initial listing.

## Naming Conventions

**Files:**
- Components: PascalCase (`Player.tsx`, `PersonCard.tsx`).
- Utilities/Libs: camelCase (`gameData.ts`, `utils.ts`).
- Pages: lowercase with hyphens (`game/page.tsx`).

**Directories:**
- Features/Domains: lowercase/kebab-case, though the structure implies feature grouping under `src/components/[feature]/` or route grouping under `src/app/[feature]/`.

## Where to Add New Code

**New Feature (e.g., a new scoring mechanism):**
- Primary logic: Modify/extend functions in `src/app/game/page.tsx`.
- Tests: Create `<FeatureName>.test.tsx` co-located within `src/components/game/` or `src/app/game/`.

**New Component (Generic UI):**
- Implementation: `src/components/ui/Button.tsx` pattern.

**New Utility/Helper:**
- Implementation: `src/lib/utils.ts` or a new file within `src/lib/` (e.g., `src/lib/math.ts`).

## Special Directories

**`src/components/game/`:**
- Purpose: Contains game-specific rendering logic.
- Generated: No.
- Committed: Yes (contains core logic).

---

*Structure analysis: 2026-01-24*
