# Coding Conventions

**Analysis Date:** 2026-01-24

## Naming Patterns

**Files:**
- Components: PascalCase (`UserCard.tsx`)
- Utilities/hooks: camelCase (`useAuth.ts`, `formatDate.ts`)
- Pages: lowercase-with-hyphens (`user-profile/page.tsx`)

**Functions:**
- Predominantly camelCase (observed in `cn`, `getRandomPerson`, `loadNewPerson`).

**Variables:**
- Standard camelCase (`playerX`, `remainingFacts`).

**Types:**
- Interfaces/Types use PascalCase (`Person`, `ColoredFact`, `FallingBlockData`).
- Enums/TypeLiterals use PascalCase (`FactColor`).

## Code Style

**Formatting:**
- Managed by Next.js default ESLint configuration, which implies Prettier integration is likely.
- File `src/lib/utils.ts` shows basic cleanup logic using array methods (`.filter(Boolean).join(" ")`).

**Linting:**
- Uses `eslint-config-next` as seen in `package.json`.

## Import Organization

**Path Aliases:**
- Standard Next.js absolute imports are used, prefixed with `@/` (e.g., `import { Person, Fact } from "@/types";`).

**Organization:**
- Imports are generally grouped by module (e.g., React hooks, local components, utilities, types).
- Example: `src/app/game/page.tsx` imports components, then config, then data helpers, then types.

## Error Handling

**Strategy:**
- **Game Logic (High Frequency/Critical Path):** Errors/missed states are handled by explicit state updates and flow control within the game loop (`useEffect` in `src/app/game/page.tsx`). Instead of throwing errors, missed facts cause life loss (`lostLife = true;`), and incorrect blocks lead to state changes (life decrement).
- **Decoy Handling:** Decoy blocks are handled gracefully by returning `"wrong"` from `getMatchResult`, which translates to a life loss rather than an exception.

**Patterns:**
- Explicit checking for null/undefined states before proceeding (e.g., `if (!currentPerson) return;` in `src/app/game/page.tsx`).
- Component lifecycle methods (`useEffect` cleanup functions) are used to manage side effects and prevent memory leaks (e.g., removing event listeners, cancelling animation frames).

## Logging

**Framework:**
- No explicit logging framework (like Winston or Pino) detected in configuration/code samples. Logging is primarily done via console outputs if debugging.

**Patterns:**
- Game logic relies on state updates (`setScore`, `setLives`, `setGameOver`) rather than console logging for core feedback.

## Comments

**When to Comment:**
- Comments are used to explain non-obvious logic, especially in the complex game loop (`src/app/game/page.tsx`). Examples: explaining score calculation logic, defining particle physics, and documenting asset configurations.
- Comments are sparse in pure component rendering logic, relying on descriptive variable and function names.

**JSDoc/TSDoc:**
- Interfaces and props often have JSDoc-style comments explaining their purpose (e.g., `PlayerProps` in `src/components/game/Player.tsx`).

## Function Design

**Size:**
- Functions appear to be kept small and focused (e.g., `loadNewPerson`, `createExplosion`, `getMatchResult` in `src/app/game/page.tsx`). Complex logic is broken down into separate, well-named callback functions.

**Parameters:**
- Functions utilize destructuring for props and arguments (e.g., `Button` component, `Explosion` component).
- Typescript interfaces are used to strictly define parameter shapes (`ButtonProps`, `ExplosionProps`).

**Return Values:**
- Core game logic functions like `getMatchResult` return distinct strings (`"perfect"`, `"partial"`, `"wrong"`) to drive flow control, rather than throwing errors for common outcomes.

## Module Design

**Exports:**
- Components use `export function` (named exports) as seen in `src/components/ui/Button.tsx`.
- Libraries/utilities use named exports (e.g., `src/lib/utils.ts` exports `cn`).

**Barrel Files:**
- A barrel file is used in `src/components/game/index.ts` to re-export components for cleaner imports in `src/app/game/page.tsx`.

---

*Convention analysis: 2026-01-24*
