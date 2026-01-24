# Game Shooting Mechanic

## What This Is

This project adds offensive capability to the existing game environment. It introduces a player-controlled projectile system activated by the ArrowUp or Spacebar keys, allowing the player to destroy incoming falling objects upon collision.

## Core Value

The core value is enabling player agency through offense, adding a layer of interaction beyond simple movement/avoidance.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] **GAME-01**: Implement projectile entity/component system.
- [ ] **GAME-02**: Bind input (ArrowUp/Spacebar) to projectile firing logic.
- [ ] **GAME-03**: Projectiles must auto-fire while input keys are held.
- [ ] **GAME-04**: Projectiles must spawn at player position when fired.
- [ ] **GAME-05**: Projectiles must travel straight up at a constant speed.
- [ ] **GAME-06**: Projectiles must be cleaned up/removed when they move off-screen.
- [ ] **GAME-07**: Projectiles must destroy (remove) any 'FallingObject' upon collision.

### Out of Scope

- Implementing a specific visual sprite for the projectile now — using a placeholder sprite/shape until confirmed. — Will be addressed in future work if time allows.
- Scoring or tracking hits/kills for now — Focus is solely on the mechanic working. — Keep v1 focused on core mechanic.

## Context

The existing codebase appears to be a game built on Next.js/React, using components like `Player.tsx` and `FallingObject.tsx`. The implementation must integrate cleanly into this component-based structure and respect existing state management patterns, likely utilizing shared context or props for player position.

## Constraints

- **Tech Stack**: Must use Next.js/React/TypeScript conventions.
- **Integration**: Must integrate with the existing game loop/rendering structure.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Projective Auto-Fire | User requested holding the key results in continuous fire | — Pending |
| Projectile Destruction | User requested objects be destroyed on hit | — Pending |

---
*Last updated: 2026-01-24 after initial scope definition*
