"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Player, FallingObject, GameBackground, Lives, PersonCard } from "@/components/game";
import { ASSETS, GAME_CONFIG } from "@/lib/assets";
import { getRandomPerson, getRandomDecoyFact } from "@/lib/gameData";
import { Person, Fact, ColoredFact, FallingBlockData, FactColor, FACT_COLORS } from "@/types";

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

  // Game objects
  const [blocks, setBlocks] = useState<FallingBlockData[]>([]);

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
  const playerXRef = useRef(0);
  const remainingFactsRef = useRef<ColoredFact[]>([]);

  // Get sizes from assets config
  const playerWidth = ASSETS.player.width;
  const playerHeight = ASSETS.player.height;
  const blockWidth = ASSETS.objects.block.width;
  const blockHeight = ASSETS.objects.block.height;

  // Keep refs in sync with state
  useEffect(() => {
    playerXRef.current = playerX;
  }, [playerX]);

  useEffect(() => {
    remainingFactsRef.current = remainingFacts;
  }, [remainingFacts]);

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
      const isCorrectColor = Math.random() < 0.5; // 50% chance of correct color

      let fact: Fact;
      let color: FactColor;

      if (isCorrectFact && remainingFactsRef.current.length > 0) {
        // Pick a random remaining fact
        const randomIndex = Math.floor(Math.random() * remainingFactsRef.current.length);
        const coloredFact = remainingFactsRef.current[randomIndex];
        fact = coloredFact;

        if (isCorrectColor) {
          // Use the correct color for this fact
          color = coloredFact.color;
        } else {
          // Use a wrong color
          const wrongColors = FACT_COLORS.filter((c) => c !== coloredFact.color);
          color = wrongColors[Math.floor(Math.random() * wrongColors.length)];
        }
      } else {
        // Pick a decoy fact with random color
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

  // Check collision between player and block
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

  // Check if a block has the correct fact AND color combo
  const isCorrectFactAndColor = useCallback((block: FallingBlockData): boolean => {
    return remainingFactsRef.current.some(
      (f) => f.id === block.fact.id && f.color === block.color
    );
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

      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "d") {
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

    const gameLoop = () => {
      // Update player position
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

      // Update falling blocks and check collisions
      setBlocks((prevBlocks) => {
        const playerY = gameHeight.current - playerHeight - 16; // bottom-4 = 16px
        const currentPlayerX = playerXRef.current;
        const remainingBlocks: FallingBlockData[] = [];
        const caughtCorrectFacts: ColoredFact[] = [];
        let scoreChange = 0;
        let livesChange = 0;

        for (const block of prevBlocks) {
          const newY = block.y + GAME_CONFIG.objectFallSpeed;

          // Check if block is off screen
          if (newY > gameHeight.current) {
            continue; // Remove block
          }

          // Check collision with player
          const updatedBlock = { ...block, y: newY };
          if (checkCollision(updatedBlock, currentPlayerX, playerY)) {
            if (isCorrectFactAndColor(block)) {
              // Caught a correct fact with correct color!
              scoreChange += GAME_CONFIG.pointsPerCatch;
              caughtCorrectFacts.push({ ...block.fact, color: block.color });
            } else {
              // Wrong fact or wrong color - lose a life
              livesChange -= 1;
            }
            continue; // Remove block after collision
          }

          remainingBlocks.push(updatedBlock);
        }

        // Apply score changes
        if (scoreChange !== 0) {
          setScore((prev) => prev + scoreChange);
        }

        // Remove caught facts from remaining facts
        if (caughtCorrectFacts.length > 0) {
          setRemainingFacts((prev) => {
            const newRemaining = prev.filter(
              (f) => !caughtCorrectFacts.some((caught) => caught.id === f.id && caught.color === f.color)
            );

            // If all facts caught, load new person
            if (newRemaining.length === 0) {
              // Use setTimeout to avoid state update during render
              setTimeout(() => {
                loadNewPerson(currentPerson?.id);
              }, 500);
            }

            return newRemaining;
          });
        }

        // Apply lives changes
        if (livesChange !== 0) {
          setLives((prev) => {
            const newLives = prev + livesChange;
            if (newLives <= 0) {
              setGameOver(true);
            }
            return Math.max(0, newLives);
          });
        }

        return remainingBlocks;
      });

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationId);
  }, [gameOver, paused, checkCollision, isCorrectFactAndColor, loadNewPerson, currentPerson?.id, playerWidth, playerHeight]);

  const restartGame = () => {
    setScore(0);
    setLives(GAME_CONFIG.initialLives);
    setBlocks([]);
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

          {/* Player */}
          <Player x={playerX} />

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
          <p className="mt-2 text-green-400">Match fact + color: +{GAME_CONFIG.pointsPerCatch}</p>
          <p className="text-red-400">Wrong combo: -1 life</p>
        </div>
      </div>
    </main>
  );
}
