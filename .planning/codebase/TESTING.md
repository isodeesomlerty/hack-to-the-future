# Testing Patterns

**Analysis Date:** 2026-01-24

## Test Framework

**Runner:**
- Next.js default configuration suggests Jest or a similar setup is intended, but no explicit configuration file (`jest.config.*`, `vitest.config.*`) was found in the root.
- The main application logic is in `src/app/game/page.tsx`, which uses "use client" and relies on `requestAnimationFrame` for its core loop, suggesting heavy reliance on integration and end-to-end testing rather than pure unit testing for the core game logic.

**Assertion Library:**
- Not explicitly detected, likely to be Jest's built-in expect or similar framework-provided assertions.

**Run Commands:**
```bash
npm run lint              # Runs ESLint checks (Next.js default)
npm run build             # Production build (used for validation)
```

## Test File Organization

**Location:**
- No test files (e.g., `*.test.ts`, `*.spec.tsx`) were found in the codebase exploration.

**Naming:**
- Not applicable.

**Structure:**
```
[No detected test files]
```

## Test Structure

**Suite Organization:**
- No structure detected as no test files were found.

**Patterns:**
- Not applicable.

## Mocking

**Framework:**
- Not explicitly detected.
- Game logic relies heavily on external data sources defined in `src/lib/gameData.ts` (`PEOPLE`, `DECOY_FACTS`). These would require mocking in unit tests.
- In the main game loop (`src/app/game/page.tsx`), functions like `getRandomPerson` and `getRandomDecoyFact` are called directly, meaning any unit tests would need to mock `Math.random` or intercept these imports.

**What to Mock:**
- `src/lib/gameData.ts` functions/constants when testing components that consume them in isolation.
- Third-party API calls (if any were present outside the scope of the current read).

**What NOT to Mock:**
- Not applicable, as no testing patterns were found.

## Fixtures and Factories

**Test Data:**
- Data is centrally defined and exported from `src/lib/gameData.ts` (`PEOPLE`, `DECOY_FACTS`). This serves as the primary "fixture" data source.

**Location:**
- Data fixtures are located in `src/lib/gameData.ts`.

## Coverage

**Requirements:**
- Not enforced or configured in detected files (`package.json` shows no coverage script).

**View Coverage:**
- Not applicable.

## Test Types

**Unit Tests:**
- Pure unit tests are not evident. Components relying on client-side logic (`"use client"`) would require a testing framework like React Testing Library integrated with Jest/Vitest.

**Integration Tests:**
- The core game logic relies on deep integration between state management (`useState`), the game loop (`useEffect` with `requestAnimationFrame`), and components. Testing this effectively would require mocking `requestAnimationFrame` and asserting side effects on state setters.

**E2E Tests:**
- Not explicitly set up.

## Common Patterns

**Async Testing:**
- Asynchronous behavior in the game is driven by `requestAnimationFrame` and `setInterval`. Testing these would require time-based mocking utilities.

**Error Testing:**
- No specific patterns for testing error pathways were observed.

---

*Testing analysis: 2026-01-24*
```
