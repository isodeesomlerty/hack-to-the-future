# Architecture

**Analysis Date:** 2026-01-24

## Pattern Overview

**Overall:** Client-Side Rendering (CSR) Game Loop within a Next.js App Router structure. The core game logic runs entirely client-side, leveraging React hooks (`useState`, `useEffect` with `requestAnimationFrame`) for managing the main game loop and object updates.

**Key Characteristics:**
- **Component-Driven:** Game elements (Player, Objects, UI) are encapsulated as React components.
- **State-Driven Logic:** Game state (position, score, lives, objects) is managed by local component state.
- **Fixed Game Loop:** Uses `requestAnimationFrame` within a `useEffect` hook to drive continuous updates, decoupled from standard React rendering cycles where possible (using refs for fast inner-loop access).
- **Data-Driven Content:** Game facts and metadata are loaded from hardcoded TypeScript files (`src/lib/gameData.ts`).

## Layers

**Presentation (UI/Components):**
- Purpose: Rendering game elements and capturing user input.
- Location: `src/components/game/` and `src/components/ui/`.
- Contains: Visual elements like `Player.tsx`, `FallingObject.tsx`, and UI elements like `PersonCard.tsx`.
- Depends on: `src/lib/assets.ts` (for dimensions/sprites), `src/types/index.ts`.
- Used by: The primary game page component.

**Game Logic (Client-Side Engine):**
- Purpose: Manages the main game loop, collision detection, scoring, and state transitions (e.g., loading next person).
- Location: Primarily within `src/app/game/page.tsx` (uses `useCallback` for performance-critical functions).
- Contains: `useEffect` hooks managing `requestAnimationFrame`, collision logic (`checkCollision`), and match evaluation (`getMatchResult`).
- Depends on: All components, assets, types, and data definitions.
- Used by: The components it renders (via props/state updates).

**Data/Configuration Layer:**
- Purpose: Stores static content (people, facts) and immutable game configuration (speed, intervals).
- Location: `src/lib/gameData.ts` (content) and `src/lib/assets.ts` (configuration).
- Contains: `PEOPLE` array, `DECOY_FACTS`, and `GAME_CONFIG` object.
- Depends on: `src/types/index.ts`.
- Used by: Game Logic layer.

## Data Flow

**[Gameplay Cycle]:**

1. **Initialization:** `src/app/game/page.tsx` loads the initial person from `src/lib/gameData.ts`.
2. **Object Spawning:** A timer (`useEffect` with `setInterval`) runs based on `GAME_CONFIG.spawnInterval`, pushing new blocks onto the `blocks` state array. Facts and colors are determined based on probability (`GAME_CONFIG.correctFactChance`).
3. **Game Loop:** `requestAnimationFrame` drives the main loop, updating player position based on keyboard input (stored in `keysPressed` ref) and advancing block Y positions.
4. **Collision & Match:** Within the loop, `checkCollision` runs. If collision occurs, `getMatchResult` determines if it was "perfect" (fact+color), "partial" (fact only), or "wrong" (decoy).
5. **State Update:** Score is updated, lives lost if necessary, and facts are removed from `remainingFacts`.
6. **Progression:** When `remainingFacts` hits zero, `loadNewPerson` is called, resetting the target facts for the player.
7. **Cleanup:** Explosions are created on matches and removed via `onComplete` callback.

**State Management:**
- Primary state is managed in `src/app/game/page.tsx` via `useState` for discrete entities (`blocks`, `explosions`, `score`, `lives`).
- High-frequency loop variables (`playerX`, current `blocks`, current `remainingFacts`) are mirrored into `useRef` hooks (`playerXRef`, `blocksRef`, etc.) to allow the `requestAnimationFrame` loop to read the latest values without triggering excessive state updates, which is crucial for performance.

## Key Abstractions

**[Sprite]:**
- Purpose: Reusable wrapper for `next/image` component, handling asset paths, dimensions, and showing a fallback color if the image is missing or path is empty.
- Examples: `src/components/game/Sprite.tsx`
- Pattern: Prop-driven rendering based on path validity.

**[FallingObject]:**
- Purpose: Encapsulates the visual representation of a fact falling from the top, combining the block sprite with an overlaid text bubble containing the fact.
- Examples: `src/components/game/FallingObject.tsx`
- Pattern: Uses positional styling (`absolute`, `left`, `top`) driven by game loop updates.

**[GameConfiguration]:**
- Purpose: Central source of truth for all tunable game mechanics (speed, intervals, points, chances).
- Examples: `src/lib/assets.ts` (`GAME_CONFIG`)
- Pattern: Static export from a configuration file, ensuring constants are consistent across the game logic.

## Entry Points

**[Homepage /]:**
- Location: `src/app/page.tsx`
- Triggers: Direct navigation to the root URL.
- Responsibilities: Simple landing page with a link to the game.

**[Game Page]:**
- Location: `src/app/game/page.tsx`
- Triggers: Direct navigation to `/game` or clicking "Play Game" on the home page.
- Responsibilities: Initializes and runs the entire game simulation, manages high-frequency loops, collision, and UI panel state.

**[Root Layout]:**
- Location: `src/app/layout.tsx`
- Triggers: Any page load within the application.
- Responsibilities: Wraps the entire application in `<html>` tags, applies global styles (`src/app/globals.css`), and sets basic metadata.

## Error Handling

**Strategy:** Failure to catch a correct fact results in life loss (managed via `lives` state decrement). Failure to catch a decoy results in life loss. There is no explicit try/catch around data loading, as data is locally hardcoded.

**Patterns:**
- Game Over is handled by setting `gameOver = true` in state, which halts the `requestAnimationFrame` loop.
- Collision resulting in a wrong answer triggers a visual "hit" effect on the player (`isHit` prop on `<Player />`).

---

*Architecture analysis: 2026-01-24*
