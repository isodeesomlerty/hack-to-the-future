import Link from "next/link";
import { ASSETS } from "@/lib/assets";

export default function Home() {
  const { background, playButton, fallbackColor } = ASSETS.landing;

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
        <Link
          href="/game"
          className="group relative inline-block"
        >
          {/* If custom play button sprite exists, use it */}
          {playButton ? (
            <img
              src={playButton}
              alt="Play"
              className="w-[30rem] h-[30rem] object-contain transition-transform group-hover:scale-110"
            />
          ) : (
            /* Fallback styled play button */
            <div className="w-48 h-48 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/50 transition-all group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-green-500/60">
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
        </Link>
      </div>
    </main>
  );
}
