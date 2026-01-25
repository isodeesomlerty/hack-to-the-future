import { FactLabel } from "./FactLabel";
import { Person, ColoredFact, FACT_COLOR_VALUES } from "@/types";

interface PersonCardProps {
  person: Person;
  remainingFacts: ColoredFact[];
}

export function PersonCard({ person, remainingFacts }: PersonCardProps) {
  return (
    <div className="w-full relative">
      {/* Retro arcade panel frame */}
      <div
        className="relative p-1"
        style={{
          background: "linear-gradient(180deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)",
          boxShadow: "4px 4px 0 #78350f, inset 2px 2px 0 #fcd34d",
        }}
      >
        {/* Inner dark panel */}
        <div
          className="p-3"
          style={{
            background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)",
            boxShadow: "inset 2px 2px 0 #0f0f1a, inset -2px -2px 0 #2a2a4a",
          }}
        >
          {/* Header with name */}
          <div className="text-center mb-3">
            <div
              className="inline-block px-4 py-1"
              style={{
                background: "linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)",
                boxShadow: "2px 2px 0 #7f1d1d, inset 1px 1px 0 #ef4444",
              }}
            >
              <h2
                className="text-lg font-bold text-yellow-300 uppercase tracking-wide"
                style={{
                  textShadow: "2px 2px 0 #000, -1px -1px 0 #000",
                  fontFamily: "system-ui, sans-serif",
                }}
              >
                {person.name}
              </h2>
            </div>
          </div>

          {/* Decorative pixel line */}
          <div className="flex justify-center gap-1 mb-3">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="w-2 h-2"
                style={{
                  backgroundColor: i % 2 === 0 ? "#fbbf24" : "#f59e0b",
                }}
              />
            ))}
          </div>

          {/* Facts label */}
          <p
            className="text-xs text-yellow-400 uppercase tracking-wider mb-2 text-center font-bold"
            style={{ textShadow: "1px 1px 0 #000" }}
          >
            ★ Catch These Facts ★
          </p>

          {/* Facts list */}
          {remainingFacts.length > 0 ? (
            <ul className="space-y-2">
              {remainingFacts.map((fact) => (
                <li
                  key={fact.id}
                  className="px-2 py-2 relative"
                  style={{
                    background: "#0a0a15",
                    border: `3px solid ${FACT_COLOR_VALUES[fact.color]}`,
                    boxShadow: `inset 2px 2px 0 rgba(255,255,255,0.1), 2px 2px 0 #000`,
                  }}
                >
                  <div className="flex items-center gap-2">
                    {/* Pixel dot indicator */}
                    <div
                      className="w-3 h-3 flex-shrink-0"
                      style={{
                        backgroundColor: FACT_COLOR_VALUES[fact.color],
                        boxShadow: `1px 1px 0 #000, inset -1px -1px 0 rgba(0,0,0,0.3)`,
                      }}
                    />
                    <FactLabel
                      fact={fact}
                      className="text-white text-sm font-medium"
                      style={{ textShadow: "1px 1px 0 #000" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div
              className="text-center py-3"
              style={{
                background: "#0a0a15",
                border: "3px solid #22c55e",
                boxShadow: "2px 2px 0 #000",
              }}
            >
              <p
                className="text-green-400 text-sm font-bold uppercase animate-pulse"
                style={{ textShadow: "1px 1px 0 #000" }}
              >
                ✓ All Facts Found!
              </p>
              <p
                className="text-yellow-300 text-xs mt-1"
                style={{ textShadow: "1px 1px 0 #000" }}
              >
                Loading Next...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
