"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Player, FallingObject, GameBackground, Lives, PersonCard, Explosion, ExplosionVariant } from "@/components/game";
import { ASSETS, GAME_CONFIG } from "@/lib/assets";
import { getRandomPerson, getRandomDecoyFact } from "@/lib/gameData";
import { Person, Fact, ColoredFact, FallingBlockData, FactColor, FACT_COLORS, Projectile } from "@/types";

interface ExplosionData { id: number; x: number; y: number; color: FactColor; variant: ExplosionVariant; }
type MatchResult = "perfect" | "partial" | "wrong";

const getRandomColor = (): FactColor => FACT_COLORS[Math.floor(Math.random() * FACT_COLORS.length)];
const assignColorsToFacts = (facts: Fact[]): ColoredFact[] => facts.map((fact, index) => ({ ...fact, color: FACT_COLORS[index % FACT_COLORS.length] }));

export default function GamePage() {
  const [playerX, setPlayerX] = useState(0);
  const [hitCount, setHitCount] = useState(0);
  const [blocks, setBlocks] = useState<FallingBlockData[]>([]);
  const [explosions, setExplosions] = useState<ExplosionData[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(GAME_CONFIG.initialLives);
  const [currentPerson, setCurrentPerson] = useState<Person | null>(null);
  const [remainingFacts, setRemainingFacts] = useState<ColoredFact[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  const keysPressed = useRef(new Set<string>());
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameWidth = useRef(0);
  const gameHeight = useRef(0);
  const nextId = useRef({ block: 0, explosion: 0 });
  const lastFiredTime = useRef(0);
  const playerXRef = useRef(playerX);
  const projectilesRef = useRef(projectiles);
  const remainingFactsRef = useRef(remainingFacts);
  const blocksRef = useRef(blocks);

  const playerWidth = ASSETS.player.width;
  const playerHeight = ASSETS.player.height;
  const blockWidth = ASSETS.objects.width;
  const blockHeight = ASSETS.objects.height;

  useEffect(() => { playerXRef.current = playerX; }, [playerX]);
  useEffect(() => { projectilesRef.current = projectiles; }, [projectiles]);
  useEffect(() => { remainingFactsRef.current = remainingFacts; }, [remainingFacts]);
  useEffect(() => { blocksRef.current = blocks; }, [blocks]);

  const loadNewPerson = useCallback((excludeId?: string) => {
    const person = getRandomPerson(excludeId);
    setCurrentPerson(person);
    setRemainingFacts(assignColorsToFacts(person.facts));
  }, []);

  useEffect(() => {
    loadNewPerson();
  }, [loadNewPerson]);

  const createExplosion = useCallback((x: number, y: number, color: FactColor, variant: ExplosionVariant) => {
    const newExplosion = { id: nextId.current.explosion++, x: x + blockWidth / 2, y: y + blockHeight / 2, color, variant };
    setExplosions(prev => [...prev, newExplosion]);
  }, [blockWidth, blockHeight]);

  const removeExplosion = useCallback((id: number) => {
    setExplosions(prev => prev.filter(e => e.id !== id));
  }, []);

  const fireProjectile = useCallback(() => {
    const PROJ_W = 8, PROJ_H = 16, PROJ_SPEED = 10;
    const newProjectile: Projectile = {
      id: `proj-${Date.now()}`,
      x: playerXRef.current + playerWidth / 2 - PROJ_W / 2,
      y: gameHeight.current - playerHeight - 16 - PROJ_H,
      vx: 0,
      vy: -PROJ_SPEED,
      width: PROJ_W,
      height: PROJ_H,
    };
    setProjectiles(prev => [...prev, newProjectile]);
  }, [playerWidth, playerHeight]);

  useEffect(() => {
    const container = gameContainerRef.current;
    if (!container) return;
    const updateSize = () => {
      gameWidth.current = container.offsetWidth;
      gameHeight.current = container.offsetHeight;
      if (playerXRef.current === 0) { // Set initial position only
        setPlayerX(gameWidth.current / 2 - playerWidth / 2);
      }
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [playerWidth]);

  useEffect(() => {
    if (gameOver || paused || !currentPerson) return;
    const spawnBlock = () => {
      if (gameWidth.current === 0) return;
      const isCorrectFact = Math.random() < GAME_CONFIG.correctFactChance && remainingFactsRef.current.length > 0;
      let fact: Fact, color: FactColor;

      if (isCorrectFact) {
        const coloredFact = remainingFactsRef.current[Math.floor(Math.random() * remainingFactsRef.current.length)];
        fact = coloredFact;
        color = coloredFact.color;
      } else {
        fact = getRandomDecoyFact();
        color = getRandomColor();
      }
      const newBlock: FallingBlockData = { id: nextId.current.block++, x: Math.random() * (gameWidth.current - blockWidth), y: -blockHeight, fact, color };
      setBlocks(prev => [...prev, newBlock]);
    };
    const intervalId = setInterval(spawnBlock, GAME_CONFIG.spawnInterval);
    return () => clearInterval(intervalId);
  }, [gameOver, paused, currentPerson, blockWidth, blockHeight]);

  const checkCollision = useCallback((block: FallingBlockData, pX: number, pY: number) => (
    block.x < pX + playerWidth && block.x + blockWidth > pX &&
    block.y < pY + playerHeight && block.y + blockHeight > pY
  ), [playerWidth, playerHeight, blockWidth, blockHeight]);

  const checkProjectileBlockCollision = useCallback((proj: Projectile, block: FallingBlockData) => (
    proj.x < block.x + blockWidth && proj.x + proj.width > block.x &&
    proj.y > block.y && proj.y < block.y + blockHeight
  ), [blockWidth, blockHeight]);

  const getMatchResult = useCallback((block: FallingBlockData): MatchResult => {
    const matchingFact = remainingFactsRef.current.find(f => f.id === block.fact.id);
    if (!matchingFact) return "wrong";
    return matchingFact.color === block.color ? "perfect" : "partial";
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent, isDown: boolean) => {
      const key = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "a", "d", " "].includes(key)) e.preventDefault();

      if (isDown) {
        keysPressed.current.add(key);
        if (key === "escape" && !gameOver) setPaused(p => !p);
        if (key === "arrowup" || key === " ") {
          const now = Date.now();
          if (!gameOver && !paused && now - lastFiredTime.current > 300) {
            lastFiredTime.current = now;
            fireProjectile();
          }
        }
      } else {
        keysPressed.current.delete(key);
      }
    };
    const down = (e: KeyboardEvent) => handleKey(e, true);
    const up = (e: KeyboardEvent) => handleKey(e, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [gameOver, paused, fireProjectile]);

  useEffect(() => {
    if (gameOver || paused) return;
    let animationId: number;
    const gameLoop = () => {
      setPlayerX(prevX => {
        let nX = prevX;
        if (keysPressed.current.has("arrowleft") || keysPressed.current.has("a")) nX -= GAME_CONFIG.playerSpeed;
        if (keysPressed.current.has("arrowright") || keysPressed.current.has("d")) nX += GAME_CONFIG.playerSpeed;
        return Math.max(0, Math.min(nX, gameWidth.current - playerWidth));
      });

      let scoreDelta = 0;
      let lifeLost = false;
      const destroyedBlockIds = new Set<number>();
      const explosionsToCreate: Omit<ExplosionData, 'id'>[] = [];
      const factsToRemove = new Set<string>();
      const pY = gameHeight.current - playerHeight - 16;
      const cPX = playerXRef.current;

      const nextProjectiles = projectilesRef.current.flatMap(proj => {
        const updatedProj = { ...proj, y: proj.y + proj.vy };
        if (updatedProj.y < -proj.height) return [];
        for (const block of blocksRef.current) {
          if (destroyedBlockIds.has(block.id)) continue;
          if (checkProjectileBlockCollision(updatedProj, block)) {
            destroyedBlockIds.add(block.id);
            const result = getMatchResult(block);
            if (result !== "wrong") {
              factsToRemove.add(block.fact.id);
              scoreDelta += result === "perfect" ? Math.floor(GAME_CONFIG.pointsPerCatch * 1.5) : GAME_CONFIG.pointsPerCatch;
              explosionsToCreate.push({ x: block.x, y: block.y, color: block.color, variant: result === "perfect" ? "confetti" : "simple" });
            }
            return []; // Projectile is used up
          }
        }
        return [updatedProj];
      });

      const nextBlocks = blocksRef.current.flatMap(block => {
        if (destroyedBlockIds.has(block.id)) return [];
        const updatedBlock = { ...block, y: block.y + GAME_CONFIG.objectFallSpeed };
        if (updatedBlock.y > gameHeight.current) return [];
        if (checkCollision(updatedBlock, cPX, pY)) {
          const result = getMatchResult(block);
          if (result === "wrong") lifeLost = true;
          else {
            factsToRemove.add(block.fact.id);
            scoreDelta += GAME_CONFIG.pointsPerCatch * 0.5; // Catching is worth less
          }
          return []; // Block is caught
        }
        return [updatedBlock];
      });

      setBlocks(nextBlocks);
      setProjectiles(nextProjectiles);

      if (lifeLost) {
        setHitCount(prev => prev + 1);
        setLives(prev => {
          const nL = prev - 1;
          if (nL <= 0) setGameOver(true);
          return Math.max(0, nL);
        });
      }
      if (scoreDelta > 0) setScore(prev => prev + scoreDelta);
      explosionsToCreate.forEach(e => createExplosion(e.x, e.y, e.color, e.variant));
      if (factsToRemove.size > 0) {
        setRemainingFacts(prev => {
          const newRemaining = prev.filter(f => !factsToRemove.has(f.id));
          if (newRemaining.length === 0 && prev.length > 0) {
            setTimeout(() => loadNewPerson(currentPerson?.id), 500);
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
    setProjectiles([]);
    setHitCount(0);
    setGameOver(false);
    setPaused(false);
    setPlayerX(gameWidth.current / 2 - playerWidth / 2);
    loadNewPerson();
  };

  const Overlay = ({ title, titleColor, score, children }: { title: string, titleColor: string, score?: number, children: React.ReactNode }) => (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-50">
      <h2 className={`text-4xl font-bold ${titleColor} mb-4`}>{title}</h2>
      {score !== undefined && <p className="text-white text-xl mb-6">Final Score: {score}</p>}
      <div className="flex gap-4">{children}</div>
    </div>
  );

  return (
    <main className="h-screen w-screen flex bg-gray-900 overflow-hidden select-none">
      <GameBackground className="w-3/4 h-full border-r-2 border-gray-600">
        <div ref={gameContainerRef} className="w-full h-full relative">
          {blocks.map(b => <FallingObject key={b.id} x={b.x} y={b.y} fact={b.fact} color={b.color} />)}
          {projectiles.map(p => <div key={p.id} style={{ position: 'absolute', left: p.x, top: p.y, width: p.width, height: p.height, backgroundColor: 'lime', zIndex: 10, borderRadius: '2px' }} />)}
          {explosions.map(e => <Explosion key={e.id} x={e.x} y={e.y} color={e.color} variant={e.variant} onComplete={() => removeExplosion(e.id)} />)}
          <Player x={playerX} isHit={hitCount > 0} key={`player-${hitCount}`} />
          {paused && !gameOver && (
            <Overlay title="Paused" titleColor="text-yellow-400">
              <button onClick={() => setPaused(false)} className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600">Continue</button>
              <button onClick={() => window.location.href = "/"} className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600">Quit</button>
            </Overlay>
          )}
          {gameOver && (
            <Overlay title="Game Over" titleColor="text-red-500" score={score}>
              <button onClick={restartGame} className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Play Again</button>
              <button onClick={() => window.location.href = "/"} className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600">Quit</button>
            </Overlay>
          )}
        </div>
      </GameBackground>
      <div className="w-1/4 h-full flex flex-col items-center p-4 overflow-y-auto">
        <h1 className="text-2xl font-bold text-white mb-4">Fact Shooter</h1>
        <div className="space-y-2 text-center mb-6 w-full">
          <div className="text-xl text-white">Score: <span className="font-bold text-green-400">{score}</span></div>
          <div className="text-xl text-white flex items-center justify-center gap-2">Lives: <Lives current={lives} /></div>
        </div>
        {currentPerson && <PersonCard person={currentPerson} remainingFacts={remainingFacts} />}
        <div className="mt-auto pt-4 space-y-1 text-gray-400 text-sm text-center">
          <p>Arrows or A/D to move. Space/Up to shoot.</p>
          <p>ESC to pause.</p>
          <p className="mt-2 text-green-400">Perfect Shot: +{Math.floor(GAME_CONFIG.pointsPerCatch * 1.5)}</p>
          <p className="text-yellow-400">Partial Shot: +{GAME_CONFIG.pointsPerCatch}</p>
          <p className="text-orange-400">Catch Fact: +{GAME_CONFIG.pointsPerCatch * 0.5}</p>
          <p className="text-red-400">Wrong Fact: -1 Life</p>
        </div>
      </div>
    </main>
  );
}