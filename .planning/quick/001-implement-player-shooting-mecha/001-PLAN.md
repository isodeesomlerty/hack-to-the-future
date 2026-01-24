---
phase: quick
plan: 1
type: execute
wave: 1
depends_on: []
files_modified: [src/types/index.ts, src/app/game/page.tsx]
autonomous: true
user_setup: []

must_haves:
  truths:
    - "Player can fire a projectile by pressing ArrowUp or Space"
    - "Projectiles originate from the player's current position"
    - "Projectiles move vertically upwards across the screen"
    - "Projectiles collide with and destroy enemy objects on contact"
    - "Projectiles that travel off-screen are automatically removed from state"
  artifacts:
    - path: "src/types/index.ts"
      provides: "Projectile type definition"
    - path: "src/app/game/page.tsx"
      provides: "Game state management and input handling"
      exports: ["PlayerState", "ProjectileState", "handleKeyDown"]
  key_links:
    - from: "input handler in page.tsx"
      to: "projectiles state array"
      via: "state update"
      pattern: "setProjectiles"
    - from: "projectile movement logic in game loop"
      to: "enemies state array"
      via: "collision detection"
      pattern: "checkCollision"
---

<objective>
Implement the player shooting mechanic, including projectile spawning on input, movement updates, collision detection, and off-screen cleanup.

Purpose: Add core combat functionality to the mecha game.
Output: Functional shooting logic integrated into the main game component.
</objective>

<execution_context>
@~/.config/opencode/get-shit-done/workflows/execute-plan.md
@~/.config/opencode/get-shit-done/templates/summary.md
</execution_context>

<context>
@src/types/index.ts
@src/app/game/page.tsx

# Convention Notes
- Use React's `useState` and `useEffect` for game state and loops within the page component.
- Assume player state (`player.position`) is available in the component scope.
- Assume enemy/object positions are also managed state arrays.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Define Projectile type in types/index.ts</name>
  <files>src/types/index.ts</files>
  <action>Create a base interface for a Projectile (or Bullet) including unique ID, position (x, y), velocity, and dimensions. Ensure it is exported.</action>
  <verify>Run `npm run lint` to check for syntax errors.</verify>
  <done>src/types/index.ts contains an exported interface named `Projectile` with necessary position/velocity fields.</done>
</task>

<task type="auto">
  <name>Task 2: Implement Projectile State, Input, and Game Loop in game/page.tsx</name>
  <files>src/app/game/page.tsx</files>
  <action>
    1. Import the new `Projectile` type.
    2. Initialize a state array for projectiles: `const [projectiles, setProjectiles] = useState<Projectile[]>([]);`
    3. Implement a keydown listener (using `useEffect` and `window`) to detect "ArrowUp" or " " (Space) key presses. On press, call a function `fireProjectile` which spawns a new projectile at the player's current coordinates (px, py - 10). Add this new projectile to the projectiles array state.
    4. Implement a game loop using `requestAnimationFrame` inside a `useEffect` hook.
    5. In the loop, iterate over the current projectiles array, update their 'y' position based on a constant upward velocity, filter out any projectiles that have moved off-screen (e.g., y &lt; 0), and update the state.
    6. Collision detection: For each projectile, check if it intersects with any enemy's bounding box. If collision occurs, filter the projectile out of the state array. Do NOT implement object destruction yet; only handle projectile cleanup for now.
  </action>
  <verify>
    1. Check console logs after pressing Space/ArrowUp to confirm projectiles are being added to state.
    2. Observe the rendered projectiles (if rendering logic is present, otherwise rely on state inspection) to confirm upward movement.
  </verify>
  <done>Projectiles are added to state on key press, move upward, and are removed when they leave the screen boundaries.</done>
</task>

</tasks>

<verification>
1. Verify projectile definition in `src/types/index.ts` is complete.
2. Verify input handlers correctly trigger projectile spawning.
3. Verify the game loop successfully updates projectile positions and cleans up off-screen bullets without crashing.
</verification>

<success_criteria>
The player can fire projectiles that travel up, hit targets, and clean up correctly without manual intervention, all managed via React state updates triggered by input and a game loop.
</success_criteria>

<output>
After completion, create `.planning/quick/001-implement-player-shooting-mecha/001-SUMMARY.md`
</output>
---