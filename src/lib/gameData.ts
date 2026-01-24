import { Person, Fact } from "@/types";

// Sample game data - replace with your own people and facts
// Each person has exactly 3 facts that players need to catch

export const PEOPLE: Person[] = [
  {
    id: "person1",
    name: "Albert Einstein",
    // nameSprite: "/assets/people/einstein-name.png",
    // portrait: "/assets/people/einstein-portrait.png",
    facts: [
      { id: "p1f1", text: "Developed theory of relativity" },
      { id: "p1f2", text: "Born in Germany" },
      { id: "p1f3", text: "Won Nobel Prize in Physics" },
    ],
  },
  {
    id: "person2",
    name: "Marie Curie",
    facts: [
      { id: "p2f1", text: "Discovered radium" },
      { id: "p2f2", text: "First woman to win Nobel Prize" },
      { id: "p2f3", text: "Born in Poland" },
    ],
  },
  {
    id: "person3",
    name: "Leonardo da Vinci",
    facts: [
      { id: "p3f1", text: "Painted the Mona Lisa" },
      { id: "p3f2", text: "Designed flying machines" },
      { id: "p3f3", text: "Born in Italy" },
    ],
  },
  {
    id: "person4",
    name: "Ada Lovelace",
    facts: [
      { id: "p4f1", text: "First computer programmer" },
      { id: "p4f2", text: "Worked with Charles Babbage" },
      { id: "p4f3", text: "Daughter of Lord Byron" },
    ],
  },
];

// Decoy facts that don't belong to any person - used to create "bad" blocks
export const DECOY_FACTS: Fact[] = [
  { id: "decoy1", text: "Invented the telephone" },
  { id: "decoy2", text: "Discovered America" },
  { id: "decoy3", text: "First person on the moon" },
  { id: "decoy4", text: "Wrote Romeo and Juliet" },
  { id: "decoy5", text: "Founded Microsoft" },
  { id: "decoy6", text: "Painted the Sistine Chapel" },
  { id: "decoy7", text: "Discovered gravity" },
  { id: "decoy8", text: "Invented the light bulb" },
];

// Helper to get a random person
export function getRandomPerson(excludeId?: string): Person {
  const available = excludeId
    ? PEOPLE.filter(p => p.id !== excludeId)
    : PEOPLE;
  return available[Math.floor(Math.random() * available.length)];
}

// Helper to get a random decoy fact
export function getRandomDecoyFact(): Fact {
  return DECOY_FACTS[Math.floor(Math.random() * DECOY_FACTS.length)];
}
