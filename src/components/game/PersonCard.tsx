import { Sprite } from "./Sprite";
import { FactLabel } from "./FactLabel";
import { Person, ColoredFact, FACT_COLOR_VALUES } from "@/types";
import { ASSETS } from "@/lib/assets";

interface PersonCardProps {
  person: Person;
  remainingFacts: ColoredFact[];
}

export function PersonCard({ person, remainingFacts }: PersonCardProps) {
  const avatarConfig = ASSETS.ui.avatar;

  return (
    <div className="bg-gray-800 rounded-lg p-4 w-full">
      {/* Header with name and avatar */}
      <div className="flex items-start justify-between mb-4">
        {/* Person name */}
        <div className="flex-1">
          {person.nameSprite ? (
            <Sprite
              src={person.nameSprite}
              width={120}
              height={24}
              alt={person.name}
            />
          ) : (
            <h2 className="text-lg font-bold text-white leading-tight">
              {person.name}
            </h2>
          )}
        </div>

        {/* Avatar - top right */}
        <div className="flex-shrink-0 ml-3">
          <Sprite
            src={person.portrait || avatarConfig.placeholder}
            width={avatarConfig.width}
            height={avatarConfig.height}
            alt={person.name}
            fallbackColor={avatarConfig.fallbackColor}
            className="rounded border-2 border-gray-600"
          />
        </div>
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
