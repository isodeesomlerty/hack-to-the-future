"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ASSETS } from "@/lib/assets";
import { startStarterMusic, stopStarterMusic } from "@/lib/sounds";

export default function Home() {
  const router = useRouter();
  const { background, playButton, fallbackColor } = ASSETS.landing;
  const [musicStarted, setMusicStarted] = useState(false);

  // Try to start music on mount
  useEffect(() => {
    const tryStartMusic = async () => {
      const started = await startStarterMusic();
      setMusicStarted(started);
    };
    tryStartMusic();

    // Cleanup on unmount
    return () => {
      stopStarterMusic();
    };
  }, []);

  // If autoplay was blocked, start music on first click anywhere
  useEffect(() => {
    if (musicStarted) return;

    const handleClick = async () => {
      const started = await startStarterMusic();
      if (started) {
        setMusicStarted(true);
        document.removeEventListener("click", handleClick);
      }
    };

    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [musicStarted]);

  const handlePlayGame = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent document click listener from restarting music
    stopStarterMusic();
    router.push("/game");
  };

  return (
    <main
      className="h-screen w-screen relative overflow-hidden"
      style={{
        backgroundColor: fallbackColor,
      }}
    >
      {/* Full-screen background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: background ? `url(${background})` : undefined,
        }}
      />

      {/* Play button - centered horizontally, below True Scoop */}
      <div className="absolute bottom-0 left-[75%] -translate-x-1/2">
        <button
          onClick={handlePlayGame}
          className="group relative inline-block"
        >
          {/* If custom play button sprite exists, use it */}
          {/* Responsive sizing: smaller on small screens, larger on big screens */}
          {playButton ? (
            <img
              src={playButton}
              alt="Play"
              className="w-48 h-48 sm:w-56 sm:h-56 md:w-72 md:h-72 lg:w-96 lg:h-96 xl:w-[28rem] xl:h-[28rem] object-contain transition-transform group-hover:scale-110"
            />
          ) : (
            /* Fallback styled play button */
            <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-48 lg:h-48 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 transition-all group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-green-500/60">
              {/* Play triangle */}
              <div
                className="w-0 h-0 ml-2"
                style={{
                  borderTop: "36px solid transparent",
                  borderBottom: "36px solid transparent",
                  borderLeft: "60px solid white",
                }}
              />
            </div>
          )}
        </button>
      </div>
    </main>
  );
}
