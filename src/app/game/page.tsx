"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Player, FallingObject, GameBackground, Lives, PersonCard, Explosion, ExplosionVariant } from "@/components/game";
import { ASSETS, GAME_CONFIG } from "@/lib/assets";
import { initSounds, playSound, startMusic, stopMusic, stopStarterMusic, startEasterEggMusic, stopEasterEggMusic } from "@/lib/sounds";
import { getRandomPerson, getRandomDecoyFact } from "@/lib/gameData";
import { Person, Fact, ColoredFact, FallingBlockData, FactColor, FACT_COLORS } from "@/types";

// Explosion effect data
interface ExplosionData {
  id: number;
  x: number;
  y: number;
  color: FactColor;
  variant: ExplosionVariant;
}

// Match result types
type MatchResult = "perfect" | "partial" | "wrong";

// Helper to get a random color
function getRandomColor(): FactColor {
  return FACT_COLORS[Math.floor(Math.random() * FACT_COLORS.length)];
}

// Helper to assign colors to facts
function assignColorsToFacts(facts: Fact[]): ColoredFact[] {
  return facts.map((fact, index) => ({
    ...fact,
    color: FACT_COLORS[index % FACT_COLORS.length],
  }));
}

export default function GamePage() {
  // Player state
  const [playerX, setPlayerX] = useState(0);
  const [hitCount, setHitCount] = useState(0);

  // Game objects
  const [blocks, setBlocks] = useState<FallingBlockData[]>([]);
  const [explosions, setExplosions] = useState<ExplosionData[]>([]);

  // Score and lives
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(GAME_CONFIG.initialLives);

  // Current person and their remaining facts (with colors)
  const [currentPerson, setCurrentPerson] = useState<Person | null>(null);
  const [remainingFacts, setRemainingFacts] = useState<ColoredFact[]>([]);

  // Game state
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  // Easter egg state
  const [easterEggClicks, setEasterEggClicks] = useState(0);
  const [showNoYouDont, setShowNoYouDont] = useState(false);
  const [showEasterEggConfirm, setShowEasterEggConfirm] = useState(false);
  const wasPlayingBeforeEasterEgg = useRef(false);

  // Easter egg mode state
  const [easterEggMode, setEasterEggMode] = useState(false);
  const [easterEggCountdown, setEasterEggCountdown] = useState<number | null>(null);
  const [easterEggSurvivalTime, setEasterEggSurvivalTime] = useState(0);
  const [playerY, setPlayerY] = useState(0);
  const playerYRef = useRef(0);
  const easterEggStartTime = useRef<number | null>(null);
  const easterEggModeRef = useRef(false);

  // Refs for game loop
  const keysPressed = useRef<Set<string>>(new Set());
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameWidth = useRef(0);
  const gameHeight = useRef(0);
  const nextBlockId = useRef(0);
  const nextExplosionId = useRef(0);
  const playerXRef = useRef(0);
  const remainingFactsRef = useRef<ColoredFact[]>([]);
  const blocksRef = useRef<FallingBlockData[]>([]);
  const lastFrameTimeRef = useRef<number>(0);

  // Get sizes from assets config (sprite dimensions for rendering)
  const playerWidth = ASSETS.player.width;
  const playerHeight = ASSETS.player.height;
  const blockSpriteWidth = ASSETS.objects.width;
  const blockSpriteHeight = ASSETS.objects.height;
  const hazardSpriteWidth = ASSETS.hazard.width;
  const hazardSpriteHeight = ASSETS.hazard.height;
  const bonusSpriteWidth = ASSETS.bonus.width;
  const bonusSpriteHeight = ASSETS.bonus.height;

  // Get hitbox dimensions for collision detection
  const playerHitbox = ASSETS.player.hitbox;
  const blockHitbox = ASSETS.objects.hitbox;
  const hazardHitbox = ASSETS.hazard.hitbox;
  const bonusHitbox = ASSETS.bonus.hitbox;

  // Keep refs in sync with state
  useEffect(() => {
    playerXRef.current = playerX;
  }, [playerX]);

  useEffect(() => {
    remainingFactsRef.current = remainingFacts;
  }, [remainingFacts]);

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  // Initialize first person and sounds
  useEffect(() => {
    // Stop starter music in case it's still playing
    stopStarterMusic();

    initSounds();
    loadNewPerson();

    // Start background music after a short delay (allows sounds to preload)
    const musicTimer = setTimeout(() => {
      startMusic();
    }, 500);

    return () => {
      clearTimeout(musicTimer);
      stopMusic();
    };
  }, []);

  // Clear blocks when tab becomes visible again (prevents pile-up from background spawning)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !gameOver) {
        // Clear any blocks that piled up while tab was hidden
        setBlocks([]);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [gameOver]);

  // Load a new person with their facts (colors assigned)
  const loadNewPerson = useCallback((excludeId?: string) => {
    const person = getRandomPerson(excludeId);
    setCurrentPerson(person);
    setRemainingFacts(assignColorsToFacts(person.facts));
  }, []);

  // Create explosion at position (centered on sprite)
  const createExplosion = useCallback((x: number, y: number, color: FactColor, variant: ExplosionVariant) => {
    const explosion: ExplosionData = {
      id: nextExplosionId.current++,
      x: x + blockSpriteWidth / 2,
      y: y + blockSpriteHeight / 2,
      color,
      variant,
    };
    setExplosions((prev) => [...prev, explosion]);
  }, [blockSpriteWidth, blockSpriteHeight]);

  // Remove explosion when complete
  const removeExplosion = useCallback((id: number) => {
    setExplosions((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // Track game container size and center player initially
  useEffect(() => {
    const updateSize = () => {
      if (gameContainerRef.current) {
        gameWidth.current = gameContainerRef.current.offsetWidth;
        gameHeight.current = gameContainerRef.current.offsetHeight;
        setPlayerX(gameWidth.current / 2 - playerWidth / 2);
      }
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    if (gameContainerRef.current) {
      resizeObserver.observe(gameContainerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [playerWidth]);

  // Spawn falling blocks with facts and colors (or hazards/bonuses) - normal mode only
  useEffect(() => {
    if (gameOver || paused || !currentPerson || easterEggMode || easterEggCountdown !== null) return;

    const spawnBlock = () => {
      if (gameWidth.current === 0 || remainingFactsRef.current.length === 0) return;

      // Roll for special spawns (hazard or bonus)
      const spawnRoll = Math.random();

      // First check if this should be a hazard (spawns less frequently)
      if (spawnRoll < GAME_CONFIG.hazardSpawnChance) {
        // Spawn a hazard object
        const newBlock: FallingBlockData = {
          id: nextBlockId.current++,
          x: Math.random() * (gameWidth.current - hazardSpriteWidth),
          y: -hazardSpriteHeight,
          fact: { id: "hazard", text: "" }, // Dummy fact for hazards
          color: "red", // Default color, not displayed for hazards
          isHazard: true,
        };
        setBlocks((prev) => [...prev, newBlock]);
        return;
      }

      // Check if this should be a bonus (spawns less frequently)
      if (spawnRoll < GAME_CONFIG.hazardSpawnChance + GAME_CONFIG.bonusSpawnChance) {
        // Spawn a bonus object
        const newBlock: FallingBlockData = {
          id: nextBlockId.current++,
          x: Math.random() * (gameWidth.current - bonusSpriteWidth),
          y: -bonusSpriteHeight,
          fact: { id: "bonus", text: "" }, // Dummy fact for bonuses
          color: "green", // Default color, not displayed for bonuses
          isBonus: true,
        };
        setBlocks((prev) => [...prev, newBlock]);
        return;
      }

      // Decide if this block has a correct fact or a decoy
      const isCorrectFact = Math.random() < GAME_CONFIG.correctFactChance;
      // Decide if the color matches (only matters for correct facts)
      const isCorrectColor = Math.random() < 0.5;

      let fact: Fact;
      let color: FactColor;

      if (isCorrectFact && remainingFactsRef.current.length > 0) {
        const randomIndex = Math.floor(Math.random() * remainingFactsRef.current.length);
        const coloredFact = remainingFactsRef.current[randomIndex];
        fact = coloredFact;

        if (isCorrectColor) {
          color = coloredFact.color;
        } else {
          const wrongColors = FACT_COLORS.filter((c) => c !== coloredFact.color);
          color = wrongColors[Math.floor(Math.random() * wrongColors.length)];
        }
      } else {
        fact = getRandomDecoyFact();
        color = getRandomColor();
      }

      const newBlock: FallingBlockData = {
        id: nextBlockId.current++,
        x: Math.random() * (gameWidth.current - blockSpriteWidth),
        y: -blockSpriteHeight,
        fact,
        color,
      };

      setBlocks((prev) => [...prev, newBlock]);
    };

    const intervalId = setInterval(spawnBlock, GAME_CONFIG.spawnInterval);
    return () => clearInterval(intervalId);
  }, [gameOver, paused, currentPerson, easterEggMode, easterEggCountdown, blockSpriteWidth, blockSpriteHeight, hazardSpriteWidth, hazardSpriteHeight, bonusSpriteWidth, bonusSpriteHeight]);

  // Easter egg mode spawning - peppers from all 4 directions
  useEffect(() => {
    if (!easterEggMode || gameOver || paused || easterEggCountdown !== null) return;

    const spawnEasterEggHazard = () => {
      if (gameWidth.current === 0 || gameHeight.current === 0) return;

      const speed = GAME_CONFIG.objectFallSpeed * 1.5;
      const newBlocks: FallingBlockData[] = [];

      // Spawn 2-3 peppers at once from different directions
      const numPeppers = 2 + Math.floor(Math.random() * 2);
      const usedDirections: number[] = [];

      for (let i = 0; i < numPeppers; i++) {
        let direction: number;
        const availableDirections = [0, 1, 2, 3].filter(d => !usedDirections.includes(d));
        if (availableDirections.length > 0) {
          direction = availableDirections[Math.floor(Math.random() * availableDirections.length)];
          usedDirections.push(direction);
        } else {
          direction = Math.floor(Math.random() * 4);
        }

        let x: number, y: number, vx: number, vy: number;
        const pepperSpeed = speed * (0.8 + Math.random() * 0.4);

        switch (direction) {
          case 0: // From top
            x = Math.random() * (gameWidth.current - hazardSpriteWidth);
            y = -hazardSpriteHeight - Math.random() * 50;
            vx = 0;
            vy = pepperSpeed;
            break;
          case 1: // From bottom
            x = Math.random() * (gameWidth.current - hazardSpriteWidth);
            y = gameHeight.current + Math.random() * 50;
            vx = 0;
            vy = -pepperSpeed;
            break;
          case 2: // From left
            x = -hazardSpriteWidth - Math.random() * 50;
            y = Math.random() * (gameHeight.current - hazardSpriteHeight);
            vx = pepperSpeed;
            vy = 0;
            break;
          case 3: // From right
            x = gameWidth.current + Math.random() * 50;
            y = Math.random() * (gameHeight.current - hazardSpriteHeight);
            vx = -pepperSpeed;
            vy = 0;
            break;
          default:
            x = 0; y = 0; vx = 0; vy = pepperSpeed;
        }

        newBlocks.push({
          id: nextBlockId.current++,
          x,
          y,
          fact: { id: "hazard", text: "" },
          color: "red",
          isHazard: true,
          velocityX: vx,
          velocityY: vy,
        });
      }

      setBlocks((prev) => [...prev, ...newBlocks]);
    };

    const intervalId = setInterval(spawnEasterEggHazard, 250);
    return () => clearInterval(intervalId);
  }, [easterEggMode, gameOver, paused, easterEggCountdown, hazardSpriteWidth, hazardSpriteHeight]);

  // Check collision between player and block hitboxes
  const checkCollision = useCallback(
    (block: FallingBlockData, currentPlayerX: number, playerY: number) => {
      // Calculate player hitbox position
      const playerHitX = currentPlayerX + playerHitbox.offsetX;
      const playerHitY = playerY + playerHitbox.offsetY;

      // Use appropriate hitbox based on block type
      const currentHitbox = block.isHazard
        ? hazardHitbox
        : block.isBonus
          ? bonusHitbox
          : blockHitbox;

      // Calculate block hitbox position
      const blockHitX = block.x + currentHitbox.offsetX;
      const blockHitY = block.y + currentHitbox.offsetY;

      // AABB collision detection using hitboxes
      return (
        blockHitX < playerHitX + playerHitbox.width &&
        blockHitX + currentHitbox.width > playerHitX &&
        blockHitY < playerHitY + playerHitbox.height &&
        blockHitY + currentHitbox.height > playerHitY
      );
    },
    [playerHitbox, blockHitbox, hazardHitbox, bonusHitbox]
  );

  // Check match result for a block
  // Returns: "perfect" (fact+color), "partial" (fact only), "wrong" (decoy)
  const getMatchResult = useCallback((block: FallingBlockData): MatchResult => {
    const matchingFact = remainingFactsRef.current.find((f) => f.id === block.fact.id);

    if (!matchingFact) {
      // Decoy fact - wrong
      return "wrong";
    }

    if (matchingFact.color === block.color) {
      // Correct fact AND correct color
      return "perfect";
    }

    // Correct fact but wrong color
    return "partial";
  }, []);

  // Register keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!gameOver) {
          setPaused((prev) => !prev);
        }
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "d" ||
          e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "w" || e.key === "s") {
        e.preventDefault();
        keysPressed.current.add(e.key.toLowerCase());
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameOver]);

  // Game loop using requestAnimationFrame
  useEffect(() => {
    if (gameOver || paused) return;

    let animationId: number;
    lastFrameTimeRef.current = performance.now();

    const gameLoop = (currentTime: number) => {
      // Calculate delta time in seconds
      const deltaTime = (currentTime - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = currentTime;

      // Cap delta time to prevent huge jumps (e.g., after tab switch)
      const cappedDelta = Math.min(deltaTime, 0.1);

      // Calculate new player position directly from ref
      let newPlayerX = playerXRef.current;
      let newPlayerY = playerYRef.current;

      if (keysPressed.current.has("arrowleft") || keysPressed.current.has("a")) {
        newPlayerX -= GAME_CONFIG.playerSpeed * cappedDelta;
      }
      if (keysPressed.current.has("arrowright") || keysPressed.current.has("d")) {
        newPlayerX += GAME_CONFIG.playerSpeed * cappedDelta;
      }

      // Vertical movement only in easter egg mode
      if (easterEggModeRef.current) {
        if (keysPressed.current.has("arrowup") || keysPressed.current.has("w")) {
          newPlayerY -= GAME_CONFIG.playerSpeed * cappedDelta;
        }
        if (keysPressed.current.has("arrowdown") || keysPressed.current.has("s")) {
          newPlayerY += GAME_CONFIG.playerSpeed * cappedDelta;
        }
        // Clamp Y to bounds
        newPlayerY = Math.max(0, Math.min(gameHeight.current - playerHeight, newPlayerY));
        playerYRef.current = newPlayerY;
        setPlayerY(newPlayerY);

        // Update survival time
        if (easterEggStartTime.current !== null) {
          setEasterEggSurvivalTime((Date.now() - easterEggStartTime.current) / 1000);
        }
      }

      // Clamp X to bounds
      newPlayerX = Math.max(0, Math.min(gameWidth.current - playerWidth, newPlayerX));

      // Update ref and state together (ref is authoritative for game loop)
      playerXRef.current = newPlayerX;
      setPlayerX(newPlayerX);

      // Process blocks using the current player position
      const currentPlayerY = easterEggModeRef.current ? newPlayerY : gameHeight.current - playerHeight - 16;
      const currentPlayerX = newPlayerX;
      const prevBlocks = blocksRef.current;
      const remainingBlocks: FallingBlockData[] = [];
      const caughtFacts: { fact: ColoredFact; matchResult: MatchResult }[] = [];
      const explosionsToCreate: { x: number; y: number; color: FactColor; variant: ExplosionVariant }[] = [];
      let scoreChange = 0;
      let lostLife = false;
      let gainedLife = false;

      for (const block of prevBlocks) {
        // Use velocity if present (easter egg mode), otherwise default fall
        const vx = block.velocityX ?? 0;
        const vy = block.velocityY ?? GAME_CONFIG.objectFallSpeed;
        const newX = block.x + vx * cappedDelta;
        const newY = block.y + vy * cappedDelta;

        // Check if block is out of bounds (any direction)
        if (newY > gameHeight.current || newY < -100 || newX > gameWidth.current || newX < -100) {
          continue;
        }

        const updatedBlock = { ...block, x: newX, y: newY };
        if (checkCollision(updatedBlock, currentPlayerX, currentPlayerY)) {
          // Hazards cause instant game over with fire explosion
          if (block.isHazard) {
            // Create fire explosion at player position
            explosionsToCreate.push({ x: currentPlayerX, y: currentPlayerY, color: "red", variant: "fire" });
            playSound("peppers");
            stopMusic();
            stopEasterEggMusic();
            setGameOver(true);
            setLives(0);
            continue;
          }

          // Bonuses give +1 HP (capped at maxLives)
          if (block.isBonus) {
            gainedLife = true;
            explosionsToCreate.push({ x: block.x, y: newY, color: "green", variant: "health" });
            playSound("cherries");
            continue;
          }

          const matchResult = getMatchResult(block);

          if (matchResult === "perfect") {
            // Both fact and color correct = 1.5x points + confetti
            scoreChange += Math.floor(GAME_CONFIG.pointsPerCatch * 1.5);
            caughtFacts.push({ fact: { ...block.fact, color: block.color }, matchResult });
            explosionsToCreate.push({ x: block.x, y: newY, color: block.color, variant: "confetti" });
            playSound("correct");
          } else if (matchResult === "partial") {
            // Correct fact, wrong color = 1.0x points + simple effect
            scoreChange += GAME_CONFIG.pointsPerCatch;
            // Find the correct color for this fact to mark it as caught
            const correctFact = remainingFactsRef.current.find((f) => f.id === block.fact.id);
            if (correctFact) {
              caughtFacts.push({ fact: correctFact, matchResult });
            }
            explosionsToCreate.push({ x: block.x, y: newY, color: block.color, variant: "simple" });
            playSound("correct");
          } else {
            // Wrong fact (decoy) = lose a life
            lostLife = true;
            playSound("wrong");
          }
          continue;
        }

        remainingBlocks.push(updatedBlock);
      }

      // Apply all state changes outside of any state updater
      setBlocks(remainingBlocks);

      if (scoreChange !== 0) {
        setScore((prev) => prev + scoreChange);
      }

      if (explosionsToCreate.length > 0) {
        explosionsToCreate.forEach((e) => createExplosion(e.x, e.y, e.color, e.variant));
      }

      if (caughtFacts.length > 0) {
        setRemainingFacts((prev) => {
          const newRemaining = prev.filter(
            (f) => !caughtFacts.some((caught) => caught.fact.id === f.id)
          );

          if (newRemaining.length === 0) {
            playSound("levelUp");
            setTimeout(() => {
              loadNewPerson(currentPerson?.id);
            }, 500);
          }

          return newRemaining;
        });
      }

      // Apply life gain (only once per frame, capped at maxLives)
      if (gainedLife) {
        setLives((prev) => Math.min(prev + 1, GAME_CONFIG.maxLives));
      }

      // Apply life loss (only once per frame)
      if (lostLife) {
        setHitCount((prev) => prev + 1);
        setLives((prev) => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            // Create explosion at player position on final death
            createExplosion(currentPlayerX, currentPlayerY, "red", "fire");
            playSound("gameOver");
            stopMusic();
            stopEasterEggMusic();
            setGameOver(true);
          }
          return Math.max(0, newLives);
        });
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, [gameOver, paused, checkCollision, getMatchResult, loadNewPerson, createExplosion, currentPerson?.id, playerWidth, playerHeight]); // eslint-disable-line react-hooks/exhaustive-deps

  const restartGame = () => {
    setScore(0);
    setLives(GAME_CONFIG.initialLives);
    setBlocks([]);
    setExplosions([]);
    setHitCount(0);
    setGameOver(false);
    setPaused(false);
    setPlayerX(gameWidth.current / 2 - playerWidth / 2);
    loadNewPerson();
    startMusic();
  };

  const quitGame = () => {
    window.location.href = "/";
  };

  const resumeGame = () => {
    setPaused(false);
  };

  // Easter egg handlers
  const handleEasterEggClick = () => {
    const newClickCount = easterEggClicks + 1;
    setEasterEggClicks(newClickCount);

    if (newClickCount === 1) {
      // First click: show "No you don't" popup
      setShowNoYouDont(true);
      setTimeout(() => setShowNoYouDont(false), 1200);
    } else if (newClickCount === 2) {
      // Second click: pause game and show confirmation
      wasPlayingBeforeEasterEgg.current = !paused;
      setPaused(true);
      stopMusic();
      setShowEasterEggConfirm(true);
    }
  };

  const handleEasterEggConfirm = (confirmed: boolean) => {
    setShowEasterEggConfirm(false);
    if (confirmed) {
      // Start easter egg mode
      startEasterEggMode();
    } else {
      // Resume game
      if (wasPlayingBeforeEasterEgg.current) {
        setPaused(false);
        startMusic();
      }
      setEasterEggClicks(0); // Reset clicks so they can try again
    }
  };

  const startEasterEggMode = () => {
    // Reset game state for easter egg mode
    setBlocks([]);
    setExplosions([]);
    setScore(0);
    setLives(1); // Single life in easter egg mode
    setGameOver(false);
    setEasterEggSurvivalTime(0);
    easterEggStartTime.current = null;

    // Center the player
    const centerX = gameWidth.current / 2 - playerWidth / 2;
    const centerY = gameHeight.current / 2 - playerHeight / 2;
    setPlayerX(centerX);
    setPlayerY(centerY);
    playerXRef.current = centerX;
    playerYRef.current = centerY;

    // Start countdown
    setEasterEggCountdown(3);
    setPaused(false);

    // Countdown sequence: 3, 2, 1, START!
    setTimeout(() => setEasterEggCountdown(2), 1000);
    setTimeout(() => setEasterEggCountdown(1), 2000);
    setTimeout(() => {
      setEasterEggCountdown(0); // 0 = "START!"
    }, 3000);
    setTimeout(() => {
      setEasterEggCountdown(null);
      setEasterEggMode(true);
      easterEggModeRef.current = true;
      easterEggStartTime.current = Date.now();
      startEasterEggMusic();
    }, 3500);
  };

  return (
    <main className="h-screen w-screen flex bg-gray-900 overflow-hidden">
      {/* Game Container - 3/4 width, full height */}
      <GameBackground className="w-3/4 h-full border-r-2 border-gray-600">
        <div ref={gameContainerRef} className="w-full h-full relative">
          {/* Falling Blocks */}
          {blocks.map((block) => (
            <FallingObject
              key={block.id}
              x={block.x}
              y={block.y}
              fact={block.fact}
              color={block.color}
              isHazard={block.isHazard}
              isBonus={block.isBonus}
            />
          ))}

          {/* Explosions */}
          {explosions.map((explosion) => (
            <Explosion
              key={explosion.id}
              x={explosion.x}
              y={explosion.y}
              color={explosion.color}
              variant={explosion.variant}
              onComplete={() => removeExplosion(explosion.id)}
            />
          ))}

          {/* Player - hidden on game over (explosion takes its place) */}
          {!gameOver && (
            <Player
              x={playerX}
              y={easterEggMode || easterEggCountdown !== null ? playerY : undefined}
              isHit={hitCount > 0}
              key={`player-${hitCount}`}
            />
          )}

          {/* Pause Overlay */}
          {paused && !gameOver && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
              <div
                className="p-6 flex flex-col items-center gap-4"
                style={{
                  background: "linear-gradient(180deg, #1a1a2e 0%, #0f0f23 100%)",
                  border: "4px solid #fbbf24",
                  boxShadow: "inset 3px 3px 0 #fcd34d, inset -3px -3px 0 #b45309, 6px 6px 0 #78350f, 0 0 30px rgba(251, 191, 36, 0.3)",
                }}
              >
                <p
                  className="text-3xl font-bold uppercase tracking-wider"
                  style={{
                    color: "#fbbf24",
                    textShadow: "2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 0 15px #f59e0b",
                    fontFamily: "monospace",
                  }}
                >
                  Paused
                </p>
                <p
                  className="text-sm font-bold text-gray-400"
                  style={{ textShadow: "1px 1px 0 #000", fontFamily: "monospace" }}
                >
                  Press ESC to resume
                </p>
                <div className="flex gap-4 mt-2">
                  <button
                    onClick={resumeGame}
                    className="px-6 py-2 font-bold uppercase tracking-wider transition-transform hover:scale-105"
                    style={{
                      background: "linear-gradient(180deg, #166534 0%, #14532d 100%)",
                      border: "3px solid #22c55e",
                      boxShadow: "2px 2px 0 #052e16, inset 1px 1px 0 #4ade80",
                      color: "#bbf7d0",
                      textShadow: "1px 1px 0 #000",
                      fontFamily: "monospace",
                    }}
                  >
                    Continue
                  </button>
                  <button
                    onClick={quitGame}
                    className="px-6 py-2 font-bold uppercase tracking-wider transition-transform hover:scale-105"
                    style={{
                      background: "linear-gradient(180deg, #7f1d1d 0%, #450a0a 100%)",
                      border: "3px solid #ef4444",
                      boxShadow: "2px 2px 0 #1c0505, inset 1px 1px 0 #b91c1c",
                      color: "#fca5a5",
                      textShadow: "1px 1px 0 #000",
                      fontFamily: "monospace",
                    }}
                  >
                    Quit
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
              <h2 className="text-4xl font-bold text-red-500 mb-4">Game Over</h2>
              {easterEggMode ? (
                <p className="text-white text-xl mb-6">
                  You survived: {easterEggSurvivalTime.toFixed(1)}s
                </p>
              ) : (
                <p className="text-white text-xl mb-6">Final Score: {score}</p>
              )}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    if (easterEggMode) {
                      setEasterEggMode(false);
                      easterEggModeRef.current = false;
                      setEasterEggClicks(0);
                    }
                    restartGame();
                  }}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Play Again
                </button>
                <button
                  onClick={quitGame}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Quit
                </button>
              </div>
            </div>
          )}

          {/* Easter Egg Countdown Overlay */}
          {easterEggCountdown !== null && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
              <div
                className="text-center animate-pulse"
                style={{ fontFamily: "monospace" }}
              >
                <p
                  className="font-bold uppercase"
                  style={{
                    fontSize: easterEggCountdown === 0 ? "6rem" : "10rem",
                    color: "#ef4444",
                    textShadow: "4px 4px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 0 40px #dc2626, 0 0 80px #dc2626",
                    letterSpacing: "0.1em",
                  }}
                >
                  {easterEggCountdown === 0 ? "START!" : easterEggCountdown}
                </p>
              </div>
            </div>
          )}

          {/* Easter egg confirmation dialog - centered in game arena */}
          {showEasterEggConfirm && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-50">
              <div
                className="p-6 flex flex-col items-center gap-4"
                style={{
                  background: "linear-gradient(180deg, #1a0a0a 0%, #0f0505 100%)",
                  border: "4px solid #dc2626",
                  boxShadow: "inset 3px 3px 0 #ef4444, inset -3px -3px 0 #7f1d1d, 6px 6px 0 #450a0a, 0 0 30px rgba(220, 38, 38, 0.5)",
                }}
              >
                <p
                  className="text-2xl font-bold uppercase tracking-wider"
                  style={{
                    color: "#ef4444",
                    textShadow: "2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 0 15px #dc2626",
                    fontFamily: "monospace",
                  }}
                >
                  Are you sure?
                </p>
                <div className="flex gap-4 mt-2">
                  <button
                    onClick={() => handleEasterEggConfirm(true)}
                    className="px-6 py-2 font-bold uppercase tracking-wider transition-transform hover:scale-105"
                    style={{
                      background: "linear-gradient(180deg, #7f1d1d 0%, #450a0a 100%)",
                      border: "3px solid #ef4444",
                      boxShadow: "2px 2px 0 #1c0505, inset 1px 1px 0 #b91c1c",
                      color: "#fca5a5",
                      textShadow: "1px 1px 0 #000",
                      fontFamily: "monospace",
                    }}
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleEasterEggConfirm(false)}
                    className="px-6 py-2 font-bold uppercase tracking-wider transition-transform hover:scale-105"
                    style={{
                      background: "linear-gradient(180deg, #374151 0%, #1f2937 100%)",
                      border: "3px solid #6b7280",
                      boxShadow: "2px 2px 0 #111827, inset 1px 1px 0 #4b5563",
                      color: "#d1d5db",
                      textShadow: "1px 1px 0 #000",
                      fontFamily: "monospace",
                    }}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </GameBackground>

      {/* Right side - retro arcade info panel */}
      <div
        className="w-1/4 min-w-[280px] h-full flex flex-col items-center p-2 sm:p-3 relative"
        style={{
          background: "linear-gradient(180deg, #8B4513 0%, #654321 50%, #3d2914 100%)",
        }}
      >
        {/* Wood grain texture */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(
              90deg,
              transparent 0px,
              transparent 3px,
              rgba(0,0,0,0.15) 3px,
              rgba(0,0,0,0.15) 6px
            )`,
          }}
        />

        {/* Inner panel with pixel border */}
        <div
          className="relative w-full h-full flex flex-col p-2 sm:p-3 overflow-hidden"
          style={{
            background: "linear-gradient(180deg, #1a1a2e 0%, #0f0f23 100%)",
            border: "4px solid #fbbf24",
            boxShadow: "inset 3px 3px 0 #fcd34d, inset -3px -3px 0 #b45309, 4px 4px 0 #3d2914",
          }}
        >
          {/* Title banner */}
          <div className="relative flex items-center justify-center mb-2 sm:mb-3 flex-shrink-0">
            <div
              className="inline-block px-4 sm:px-6 py-1 sm:py-2"
              style={{
                background: "linear-gradient(180deg, #dc2626 0%, #991b1b 100%)",
                boxShadow: "3px 3px 0 #450a0a, inset 2px 2px 0 #ef4444",
                border: "2px solid #fbbf24",
              }}
            >
              <h1
                className="text-lg sm:text-xl font-bold text-yellow-300 uppercase tracking-wider"
                style={{
                  textShadow: "2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000",
                }}
              >
                True Scoop
              </h1>
            </div>
            {/* Easter egg button - small pixel sprite */}
            {!easterEggMode && !gameOver && (
              <button
                onClick={handleEasterEggClick}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 cursor-pointer hover:scale-110 transition-transform overflow-hidden"
                style={{ imageRendering: "pixelated" }}
                title=""
              >
                <img
                  src="/assets/easteregg/EasterEgg.png"
                  alt=""
                  className="w-full h-full object-cover pixelated"
                  style={{ imageRendering: "pixelated" }}
                />
              </button>
            )}
          </div>

          {/* Easter Egg Mode Sidebar */}
          {easterEggMode || easterEggCountdown !== null ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              {/* SURVIVE! text */}
              <h2
                className="text-4xl font-bold uppercase tracking-wider mb-8 animate-pulse"
                style={{
                  color: "#ef4444",
                  textShadow: "3px 3px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 0 20px #dc2626, 0 0 40px #dc2626",
                  fontFamily: "monospace",
                }}
              >
                SURVIVE!
              </h2>

              {/* Timer */}
              <div
                className="p-4 text-center"
                style={{
                  background: "#0a0505",
                  border: "4px solid #dc2626",
                  boxShadow: "inset 3px 3px 0 #7f1d1d, 3px 3px 0 #450a0a, 0 0 20px rgba(220, 38, 38, 0.3)",
                }}
              >
                <p
                  className="text-5xl font-bold"
                  style={{
                    color: "#ef4444",
                    textShadow: "3px 3px 0 #000, 0 0 15px #dc2626",
                    fontFamily: "monospace",
                  }}
                >
                  {easterEggSurvivalTime.toFixed(1)}s
                </p>
              </div>

              {/* Controls hint */}
              <div className="mt-8 text-center">
                <p
                  className="text-sm font-bold text-gray-400"
                  style={{ textShadow: "1px 1px 0 #000", fontFamily: "monospace" }}
                >
                  WASD or Arrow Keys
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Score and Lives row - fixed, side by side on small screens */}
              <div className="flex gap-2 mb-2 sm:mb-3 flex-shrink-0">
                {/* Score display - arcade style */}
                <div
                  className="flex-1 p-1 sm:p-2 text-center"
                  style={{
                    background: "#0a0a15",
                    border: "3px solid #f59e0b",
                    boxShadow: "inset 2px 2px 0 #000, 2px 2px 0 #78350f",
                  }}
                >
                  <p
                    className="text-xs sm:text-sm font-bold text-yellow-400 uppercase tracking-wider mb-1"
                    style={{ textShadow: "1px 1px 0 #000" }}
                  >
                    Score
                  </p>
                  <p
                    className="text-lg sm:text-2xl font-bold text-green-400"
                    style={{
                      textShadow: "2px 2px 0 #000, 0 0 10px #22c55e",
                      fontFamily: "monospace",
                    }}
                  >
                    {score.toString().padStart(6, "0")}
                  </p>
                </div>

                {/* Lives display */}
                <div
                  className="flex-1 p-1 sm:p-2 text-center"
                  style={{
                    background: "#0a0a15",
                    border: "3px solid #f59e0b",
                    boxShadow: "inset 2px 2px 0 #000, 2px 2px 0 #78350f",
                  }}
                >
                  <p
                    className="text-xs sm:text-sm font-bold text-yellow-400 uppercase tracking-wider mb-1"
                    style={{ textShadow: "1px 1px 0 #000" }}
                  >
                    Lives
                  </p>
                  <div className="flex justify-center">
                    <Lives current={lives} />
                  </div>
                </div>
              </div>

              {/* Current Person and Facts - scrollable middle section */}
              <div className="flex-1 mb-2 sm:mb-3 overflow-y-auto min-h-0">
                {currentPerson && (
                  <PersonCard person={currentPerson} remainingFacts={remainingFacts} />
                )}
              </div>

              {/* Instructions panel - fixed at bottom */}
              <div
                className="p-2 sm:p-3 flex-shrink-0"
                style={{
                  background: "#0a0a15",
                  border: "3px solid #f59e0b",
                  boxShadow: "inset 2px 2px 0 #000, 2px 2px 0 #78350f",
                }}
              >
                <p
                  className="text-sm sm:text-base font-bold text-yellow-400 uppercase tracking-wider mb-2 sm:mb-3 text-center"
                  style={{ textShadow: "1px 1px 0 #000" }}
                >
                  ★ How To Play ★
                </p>
                <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm font-bold text-center" style={{ textShadow: "1px 1px 0 #000" }}>
                  <p className="text-gray-300">← → or A/D to move</p>
                  <p className="text-gray-300">ESC to pause</p>
                  <div className="flex justify-center gap-1 my-2 sm:my-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-500" />
                    ))}
                  </div>
                  <p className="text-green-400">Perfect: +{Math.floor(GAME_CONFIG.pointsPerCatch * 1.5)} pts</p>
                  <p className="text-yellow-300">Partial: +{GAME_CONFIG.pointsPerCatch} pts</p>
                  <p className="text-red-400">Wrong: -1 life</p>
                  <p className="text-pink-400">Cherry: +1 life</p>
                  <p className="text-orange-400">Pepper: Game over!</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Easter egg "No you don't" popup - positioned near the button (top right of sidebar) */}
      {showNoYouDont && (
        <div className="fixed top-16 right-8 pointer-events-none z-50">
          <div
            className="px-4 py-2 animate-bounce"
            style={{
              background: "linear-gradient(180deg, #1a0a0a 0%, #0f0505 100%)",
              border: "3px solid #dc2626",
              boxShadow: "3px 3px 0 #450a0a, inset 2px 2px 0 #ef4444, 0 0 20px rgba(220, 38, 38, 0.5)",
            }}
          >
            <p
              className="text-lg font-bold uppercase tracking-wider"
              style={{
                color: "#ef4444",
                textShadow: "2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 0 10px #dc2626",
                fontFamily: "monospace",
              }}
            >
              No you don&apos;t
            </p>
          </div>
        </div>
      )}

    </main>
  );
}
