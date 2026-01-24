"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Player, FallingObject, GameBackground, Lives, PersonCard, Explosion, ExplosionVariant } from "@/components/game";
import { ASSETS, GAME_CONFIG } from "@/lib/assets";
import { getRandomPerson, getRandomDecoyFact } from "@/lib/gameData";
import { Person, Fact, ColoredFact, FallingBlockData, FactColor, FACT_COLORS, Projectile, PlayerState } from "@/types";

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
  const [projectiles, setProjectiles] = useState<Projectile[]>([]); // NEW STATE

  // Score and lives
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(GAME_CONFIG.initialLives);

  // Current person and their remaining facts (with colors)
  const [currentPerson, setCurrentPerson] = useState<Person | null>(null);
  const [remainingFacts, setRemainingFacts] = useState<ColoredFact[]>([]);

  // Game state
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  // Refs for game loop
  const keysPressed = useRef<Set<string>>(new Set());
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameWidth = useRef(0);
  const gameHeight = useRef(0);
  const nextBlockId = useRef(0);
  const nextExplosionId = useRef(0);
  const playerXRef = useRef(0);
  const projectilesRef = useRef<Projectile[]>([]); // NEW REF
  const remainingFactsRef = useRef<ColoredFact[]>([]);
  const blocksRef = useRef<FallingBlockData[]>([]);

  // Get sizes from assets config
  const playerWidth = ASSETS.player.width;
  const playerHeight = ASSETS.player.height;
  const blockWidth = ASSETS.objects.width;
  const blockHeight = ASSETS.objects.height;

  // Keep refs in sync with state
  useEffect(() => {
    playerXRef.current = playerX;
  }, [playerX]);

  useEffect(() => {
    projectilesRef.current = projectiles;
  }, [projectiles]);

  useEffect(() => {
    remainingFactsRef.current = remainingFacts;
  }, [remainingFacts]);

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  // Initialize first person
  useEffect(() => {
    loadNewPerson();
  }, []);

  // Load a new person with their facts (colors assigned)
  const loadNewPerson = useCallback((excludeId?: string) => {
    const person = getRandomPerson(excludeId);
    setCurrentPerson(person);
    setRemainingFacts(assignColorsToFacts(person.facts));
  }, []);

  // Create explosion at position
  const createExplosion = useCallback((x: number, y: number, color: FactColor, variant: ExplosionVariant) => {
    const explosion: ExplosionData = {
      id: nextExplosionId.current++,
      x: x + blockWidth / 2,
      y: y + blockHeight / 2,
      color,
      variant,
    };
    setExplosions((prev) => [...prev, explosion]);
  }, [blockWidth, blockHeight]);

  // Remove explosion when complete
  const removeExplosion = useCallback((id: number) => {
    setExplosions((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // NEW: Fire projectile function (Task 2.3)
  const fireProjectile = useCallback(() => {
    if (gameOver || paused || gameWidth.current === 0) return;

    // Assumption: Using constants for projectile properties if GAME_CONFIG is incomplete (Deviation Rule 2)
    const PROJ_SPEED = 10; 
    const PROJ_W = 8;
    const PROJ_H = 16;

    const newProjectile: Projectile = {
      id: \`proj-\${Date.now()}-\${Math.random()}\`,
      x: playerXRef.current + playerWidth / 2 - PROJ_W / 2, // Center on player X
      y: gameHeight.current - playerHeight - 16 - PROJ_H, // Spawn just above player (using existing playerY offset logic)
      vx: 0, // Vertical only
      vy: PROJ_SPEED, // Upward velocity
      width: PROJ_W,
      height: PROJ_H,
    };
    
    setProjectiles((prev) => [...prev, newProjectile]);
  }, [gameOver, paused, playerWidth, playerHeight]);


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

  // Spawn falling blocks with facts and colors
  useEffect(() => {
    if (gameOver || paused || !currentPerson) return;

    const spawnBlock = () => {
      if (gameWidth.current === 0 || remainingFactsRef.current.length === 0) return;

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
        x: Math.random() * (gameWidth.current - blockWidth),
        y: -blockHeight,
        fact,
        color,
      };

      setBlocks((prev) => [...prev, newBlock]);
    };

    const intervalId = setInterval(spawnBlock, GAME_CONFIG.spawnInterval);
    return () => clearInterval(intervalId);
  }, [gameOver, paused, currentPerson, blockWidth, blockHeight]);

  // Check collision between player and block (Player vs Block for life loss)
  const checkCollision = useCallback(
    (block: FallingBlockData, currentPlayerX: number, playerY: number) => {
      return (
        block.x < currentPlayerX + playerWidth &&
        block.x + blockWidth > currentPlayerX &&
        block.y < playerY + playerHeight &&
        block.y + blockHeight > playerY
      );
    },
    [playerWidth, playerHeight, blockWidth, blockHeight]
  );
  
  // NEW: Projectile vs Block collision check helper (Task 2.6)
  const checkProjectileBlockCollision = useCallback(
    (proj: Projectile, block: FallingBlockData) => {
        return (
            proj.x < block.x + blockWidth &&
            proj.x + proj.width > block.x &&
            proj.y < block.y + blockHeight &&
            proj.y + proj.height > block.y
        );
    },
    [blockWidth, blockHeight]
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

      const key = e.key.toLowerCase();
      
      if (key === "arrowleft" || key === "arrowright" || key === "a" || key === "d") {
        e.preventDefault();
        keysPressed.current.add(key);
      } 
      
      // NEW: Handle shooting input (ArrowUp or Space) (Task 2.3)
      if (key === "arrowup" || key === " ") {
        e.preventDefault();
        if (!gameOver && !paused) {
            fireProjectile();
        }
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
  }, [gameOver, paused, fireProjectile]);

  // Game loop using requestAnimationFrame (MODIFIED)
  useEffect(() => {
    if (gameOver || paused) return;

    let animationId: number;

    const gameLoop = () => {
      
      // 1. Process Projectiles (NEW LOGIC - Must run before player movement to affect block state for player collision)
      const prevProjectiles = projectilesRef.current;
      const remainingProjectiles: Projectile[] = [];
      const hitBlocksIds: number[] = []; // IDs of blocks destroyed by projectiles
      let scoreChangeFromShots = 0;
      let explosionsToCreate: { x: number; y: number; color: FactColor; variant: ExplosionVariant }[] = [];
      
      for (const proj of prevProjectiles) {
          const newY = proj.y - proj.vy; // VY is upward speed, so we subtract
          
          // Cleanup: Remove projectiles that move off the top screen (Y < 0)
          if (newY < -proj.height) { 
              continue; 
          }
          
          const updatedProj = { ...proj, y: newY };
          let projectileHit = false;

          // Collision with Blocks (Task 2.6)
          for (const block of blocksRef.current) {
              if (hitBlocksIds.includes(block.id)) continue; // Already destroyed by a prior projectile this frame
              
              if (checkProjectileBlockCollision(updatedProj, block)) {
                  // Collision detected! Projectile is destroyed
                  projectileHit = true;
                  hitBlocksIds.push(block.id);
                  
                  // Handle scoring/effects based on what block was hit
                  const matchResult = getMatchResult(block);

                  if (matchResult === "perfect") {
                    scoreChangeFromShots += Math.floor(GAME_CONFIG.pointsPerCatch * 1.5);
                    explosionsToCreate.push({ x: block.x, y: block.y, color: block.color, variant: "confetti" });
                  } else if (matchResult === "partial") {
                    scoreChangeFromShots += GAME_CONFIG.pointsPerCatch;
                    explosionsToCreate.push({ x: block.x, y: block.y, color: block.color, variant: "simple" });
                  } 
                  
                  break; // A projectile only destroys one block per frame
              }
          }
          
          if (!projectileHit) {
              remainingProjectiles.push(updatedProj);
          }
      }
      
      // Apply projectile state updates
      if (scoreChangeFromShots !== 0) {
          setScore((prev) => prev + scoreChangeFromShots);
      }
      if (explosionsToCreate.length > 0) {
          explosionsToCreate.forEach((e) => createExplosion(e.x, e.y, e.color, e.variant));
      }
      
      // Filter blocks destroyed by projectiles
      setBlocks(prevBlocks => prevBlocks.filter(block => !hitBlocksIds.includes(block.id)));
      
      // Update projectile state (Task 2.5 cleanup)
      setProjectiles(remainingProjectiles);


      // 2. Update player position (Original Line 249)
      setPlayerX((prevX) => {
        let newX = prevX;

        if (keysPressed.current.has("arrowleft") || keysPressed.current.has("a")) {
          newX -= GAME_CONFIG.playerSpeed;
        }
        if (keysPressed.current.has("arrowright") || keysPressed.current.has("d")) {
          newX += GAME_CONFIG.playerSpeed;
        }

        if (newX < 0) {
          newX = 0;
        }
        if (newX > gameWidth.current - playerWidth) {
          newX = gameWidth.current - playerWidth;
        }

        return newX;
      });

      // 3. Process existing Block movement and Player collision (Original Logic)
      const playerY = gameHeight.current - playerHeight - 16;
      const currentPlayerX = playerXRef.current;
      const prevBlocks = blocksRef.current;
      const remainingBlocks: FallingBlockData[] = [];
      const caughtFacts: { fact: ColoredFact; matchResult: MatchResult }[] = [];
      let lostLife = false;

      for (const block of prevBlocks) {
        // Skip block if it was destroyed by a projectile this frame
        if (hitBlocksIds.includes(block.id)) continue; 
        
        const newY = block.y + GAME_CONFIG.objectFallSpeed;

        if (newY > gameHeight.current) {
          continue; // Off screen, below player line
        }

        const updatedBlock = { ...block, y: newY };
        if (checkCollision(updatedBlock, currentPlayerX, playerY)) {
          const matchResult = getMatchResult(block);

          if (matchResult === "wrong") {
             // Wrong fact (decoy) = lose a life
             lostLife = true;
          } else {
             // Correct fact, but player caught it before projectile (should be rare/unintended)
             caughtFacts.push({ fact: { ...block.fact, color: block.color }, matchResult });
          }
          continue;
        }

        remainingBlocks.push(updatedBlock);
      }

      // Apply state changes outside of any state updater
      setBlocks(remainingBlocks);
      
      if (lostLife) {
        setHitCount((prev) => prev + 1);
        setLives((prev) => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameOver(true);
          }
          return Math.max(0, newLives);
        });
      }
      
      if (caughtFacts.length > 0) {
        setRemainingFacts((prev) => {
          const newRemaining = prev.filter(
            (f) => !caughtFacts.some((caught) => caught.fact.id === f.id)
          );

          if (newRemaining.length === 0) {
            setTimeout(() => {
              loadNewPerson(currentPerson?.id);
            }, 500);
          }

          return newRemaining;
        });
      }

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, [gameOver, paused, checkCollision, getMatchResult, loadNewPerson, createExplosion, currentPerson?.id, playerWidth, playerHeight, checkProjectileBlockCollision]);

  const restartGame = () => {
    setScore(0);
    setLives(GAME_CONFIG.initialLives);
    setBlocks([]);
    setExplosions([]);
    setProjectiles([]); // NEW: Clear projectiles on restart
    setHitCount(0);
    setGameOver(false);
    setPaused(false);
    setPlayerX(gameWidth.current / 2 - playerWidth / 2);
    loadNewPerson();
  };

  const quitGame = () => {
    window.location.href = "/";
  };

  const resumeGame = () => {
    setPaused(false);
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
            />
          ))}
          
          {/* Projectiles (NEW RENDER) */}
          {projectiles.map((proj) => (
              <div 
                key={proj.id}
                style={{
                    position: 'absolute',
                    left: proj.x,
                    top: proj.y,
                    width: proj.width,
                    height: proj.height,
                    backgroundColor: 'lime', // Simple color for projectile
                    zIndex: 50,
                }}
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

          {/* Player */}
          <Player x={playerX} isHit={hitCount > 0} key={`player-${hitCount}`} />

          {/* Pause Overlay */}
          {paused && !gameOver && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
              <h2 className="text-4xl font-bold text-yellow-400 mb-4">Paused</h2>
              <p className="text-gray-300 mb-6">Press ESC to resume</p>
              <div className="flex gap-4">
                <button
                  onClick={resumeGame}
                  className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Continue
                </button>
                <button
                  onClick={quitGame}
                  className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Quit
                </button>
              </div>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center">
              <h2 className="text-4xl font-bold text-red-500 mb-4">Game Over</h2>
              <p className="text-white text-xl mb-6">Final Score: {score}</p>
              <div className="flex gap-4">
                <button
                  onClick={restartGame}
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
        </div>
      </GameBackground>

      {/* Right side - info panel */}
      <div className="w-1/4 h-full flex flex-col items-center p-4 overflow-y-auto">
        <h1 className="text-2xl font-bold text-white mb-4">Fact Catcher</h1>

        {/* Score and Lives */}
        <div className="space-y-2 text-center mb-6 w-full">
          <div className="text-xl text-white">
            Score: <span className="font-bold text-green-400">{score}</span>
          </div>
          <div className="text-xl text-white flex items-center justify-center gap-2">
            Lives: <Lives current={lives} />
          </div>
        </div>

        {/* Current Person and Facts */}
        {currentPerson && (
          <PersonCard person={currentPerson} remainingFacts={remainingFacts} />
        )}

        {/* Instructions */}
        <div className="mt-6 space-y-1 text-gray-400 text-sm text-center">
          <p>Use Arrow Keys or A/D to move</p>
          <p>Press ESC to pause</p>
          <p className="mt-2 text-green-400">Perfect match: +{Math.floor(GAME_CONFIG.pointsPerCatch * 1.5)} pts</p>
          <p className="text-yellow-400">Partial match: +{GAME_CONFIG.pointsPerCatch} pts</p>
          <p className="text-red-400">Wrong fact: -1 life</p>
          <p className="text-lime-400">Press Space/ArrowUp to shoot</p>
        </div>
      </div>
    </main>
  );
}