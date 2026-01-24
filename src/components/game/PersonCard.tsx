import { FactLabel } from "./FactLabel";
import { Person, ColoredFact, FACT_COLOR_VALUES } from "@/types";

interface PersonCardProps {
  person: Person;
  remainingFacts: ColoredFact[];
}

export function PersonCard({ person, remainingFacts }: PersonCardProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 w-full">
      {/* Header with centered name */}
      <div className="text-center mb-4">
        <h2 className="text-xl font-bold text-white">
          {person.name}
        </h2>
      </div>

      {/* Facts to catch */}
      <div className="space-y-2">
        <p className="text-xs text-gray-400 uppercase tracking-wide">
          Catch these facts with matching colors:
        </p>
        {remainingFacts.length > 0 ? (
          <ul className="space-y-2">
            {remainingFacts.map((fact) => (
              <li
                key={fact.id}
                className="rounded px-3 py-2 border-l-4 bg-gray-700"
                style={{ borderLeftColor: FACT_COLOR_VALUES[fact.color] }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: FACT_COLOR_VALUES[fact.color] }}
                  />
                  <FactLabel fact={fact} className="text-white text-sm" />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-yellow-400 text-sm font-medium">
            All facts collected! Loading next person...
          </p>
        )}
      </div>
    </div>
  );
}
