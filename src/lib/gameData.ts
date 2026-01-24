import { Person, Fact } from "@/types";

// Classmate data extracted from yearbook
export const PEOPLE: Person[] = [
  {
    id: "person1",
    name: "Nancy Liang",
    portrait: "/photos/nancy-liang.jpg",
    facts: [
      { id: "p1f1", text: "Hometown: Brooklyn, NY" },
      { id: "p1f2", text: "Undergrad: Cornell University" },
      { id: "p1f3", text: "Hobbies: Ceramics, running, cats" },
      { id: "p1f4", text: "Never experienced Covid lockdown!" },
    ],
  },
  {
    id: "person2",
    name: "Yimeng Li",
    portrait: "/photos/yimeng-li.jpg",
    facts: [
      { id: "p2f1", text: "Hometown: Shanghai" },
      { id: "p2f2", text: "Undergrad: Tsinghua University" },
      { id: "p2f3", text: "Fun fact: Poor with computer games" },
      { id: "p2f4", text: "Exp: Capital One, Tencent, Citi" },
    ],
  },
  {
    id: "person3",
    name: "Iso Deesomlert",
    portrait: "/photos/iso-deesomlert.jpg",
    facts: [
      { id: "p3f1", text: "Hometown: Bangkok, Thailand" },
      { id: "p3f2", text: "Undergrad: Oxford (PPE)" },
      { id: "p3f3", text: "Childhood dream: taxi driver" },
      { id: "p3f4", text: "2.5 years consulting in London" },
    ],
  },
  {
    id: "person4",
    name: "Che-Wei (Jerry) Hsieh",
    portrait: "/photos/che-wei-jerry-hsieh.jpg",
    facts: [
      { id: "p4f1", text: "Hometown: Taipei, Taiwan" },
      { id: "p4f2", text: "Background: Chemical Engineering" },
      { id: "p4f3", text: "Builds custom mechanical keyboards" },
      { id: "p4f4", text: "Hobbies: Badminton & PC building" },
    ],
  },
  {
    id: "person5",
    name: "Andrea Causio",
    portrait: "/photos/andrea-causio.jpg",
    facts: [
      { id: "p5f1", text: "Hometown: Bari, Italy" },
      { id: "p5f2", text: "Background: Medical Doctor" },
      { id: "p5f3", text: "Quote: Enjoying pasta while it lasts!" },
      { id: "p5f4", text: "Fact-checks history in movies" },
    ],
  },
  {
    id: "person6",
    name: "Yanxin Chen",
    portrait: "/photos/yanxin-chen.jpg",
    facts: [
      { id: "p6f1", text: "Hometown: Chongqing, China" },
      { id: "p6f2", text: "Undergrad: CUHK Shenzhen" },
      { id: "p6f3", text: "Took 1 year to get driving license" },
      { id: "p6f4", text: "Still can't really drive!" },
    ],
  },
  {
    id: "person7",
    name: "Wenbo Jiao",
    portrait: "/photos/wenbo-jiao.jpg",
    facts: [
      { id: "p7f1", text: "Hometown: Tianjin, China" },
      { id: "p7f2", text: "Undergrad: NUS (Finance)" },
      { id: "p7f3", text: "Hobbies: Making music & guitar" },
      { id: "p7f4", text: "Has their own music album cover" },
    ],
  },
  {
    id: "person8",
    name: "Rachel Blair",
    portrait: "/photos/rachel-blair.jpg",
    facts: [
      { id: "p8f1", text: "Hometown: Near Washington D.C." },
      { id: "p8f2", text: "Background: Sociology & Arts Politics" },
      { id: "p8f3", text: "Met two US presidents!" },
      { id: "p8f4", text: "Loves Real Housewives of Potomac" },
    ],
  },
  {
    id: "person9",
    name: "Yiwen Ding",
    portrait: "/photos/yiwen-ding.jpg",
    facts: [
      { id: "p9f1", text: "Hometown: Zhengzhou, China" },
      { id: "p9f2", text: "Undergrad: Cornell (Food Science)" },
      { id: "p9f3", text: "Took 6 tries to pass NY road test" },
      { id: "p9f4", text: "Hobbies: Sleeping" },
    ],
  },
  {
    id: "person10",
    name: "Zihan Ma (Mia)",
    portrait: "/photos/zihan-ma-mia.jpg",
    facts: [
      { id: "p10f1", text: "Hometown: Anhui, China" },
      { id: "p10f2", text: "Background: Architecture" },
      { id: "p10f3", text: "Slow at exporting travel photos" },
      { id: "p10f4", text: "Goal: Eat all favorite food in China" },
    ],
  },
  {
    id: "person11",
    name: "Zihe Lin",
    portrait: "/photos/zihe-lin.jpg",
    facts: [
      { id: "p11f1", text: "Hometown: Beijing, China" },
      { id: "p11f2", text: "Undergrad: Wuhan University (PPE)" },
      { id: "p11f3", text: "Made a game mod in primary school" },
      { id: "p11f4", text: "Interned at a think tank" },
    ],
  },
  {
    id: "person12",
    name: "Melody Hashemi",
    portrait: "/photos/melody-hashemi.jpg",
    facts: [
      { id: "p12f1", text: "Hometown: Gaithersburg, MD" },
      { id: "p12f2", text: "Undergrad: UMD (Econ/Govt)" },
      { id: "p12f3", text: "Knows way too much pop culture" },
      { id: "p12f4", text: "Background: Software Consulting" },
    ],
  },
  {
    id: "person13",
    name: "Ethan Kallett",
    portrait: "/photos/ethan-kallett.jpg",
    facts: [
      { id: "p13f1", text: "Hometown: Vienna, VA" },
      { id: "p13f2", text: "Undergrad: UPenn (Economics)" },
      { id: "p13f3", text: "Lived >1 month in 11 countries" },
      { id: "p13f4", text: "Hobbies: Afrobeats & Latin Dance" },
    ],
  },
  {
    id: "person14",
    name: "Yuki Chen",
    portrait: "/photos/yuki-chen.jpg",
    facts: [
      { id: "p14f1", text: "Hometown: Guangzhou, China" },
      { id: "p14f2", text: "Undergrad: UChicago (Econ)" },
      { id: "p14f3", text: "Has rare coffee tasting certificate" },
      { id: "p14f4", text: "Hobbies: Freestyle hiphop dancing" },
    ],
  },
  {
    id: "person15",
    name: "Tasdid Hossain",
    portrait: "/photos/tasdid-hossain.jpg",
    facts: [
      { id: "p15f1", text: "Hometown: Brooklyn, NY" },
      { id: "p15f2", text: "Undergrad: Binghamton (Biology)" },
      { id: "p15f3", text: "Collects Smiskis (little green dudes)" },
      { id: "p15f4", text: "Interests: EDM and Kpop concerts" },
    ],
  },
  {
    id: "person16",
    name: "Daniel Seymour",
    portrait: "/photos/daniel-seymour.jpg",
    facts: [
      { id: "p16f1", text: "Hometown: Bristol, UK" },
      { id: "p16f2", text: "Undergrad: LSE (Econometrics)" },
      { id: "p16f3", text: "Was a chess teacher in Australia" },
      { id: "p16f4", text: "Hobbies: Squash + Reading" },
    ],
  },
  {
    id: "person17",
    name: "Anne Lee",
    portrait: "/photos/anne-lee.jpg",
    facts: [
      { id: "p17f1", text: "Hometown: Asheboro, NC" },
      { id: "p17f2", text: "Undergrad: UNC Chapel Hill" },
      { id: "p17f3", text: "Quit job to travel the world for a year" },
      { id: "p17f4", text: "Hobbies: Film photography & yoga" },
    ],
  },
  {
    id: "person18",
    name: "Jiani Liu",
    portrait: "/photos/jiani-liu.jpg",
    facts: [
      { id: "p18f1", text: "Hometown: Hohhot, China" },
      { id: "p18f2", text: "Undergrad: Rice Univ (Architecture)" },
      { id: "p18f3", text: "Took class in a building she designed" },
      { id: "p18f4", text: "Hobbies: Painting, skiing, calligraphy" },
    ],
  },
  {
    id: "person19",
    name: "Isaac Lee",
    portrait: "/photos/isaac-lee.jpg",
    facts: [
      { id: "p19f1", text: "Hometown: Hong Kong" },
      { id: "p19f2", text: "Undergrad: Cambridge (Economics)" },
      { id: "p19f3", text: "Background: Tech Equity Research" },
      { id: "p19f4", text: "Traveled to 10+ locations in 2025" },
    ],
  },
  {
    id: "person20",
    name: "Nikunj Agrawal",
    portrait: "/photos/nikunj-agrawal.jpg",
    facts: [
      { id: "p20f1", text: "Hometown: Nepal" },
      { id: "p20f2", text: "Undergrad: University of Delhi" },
      { id: "p20f3", text: "Life's first flight was 17 hours long" },
      { id: "p20f4", text: "Hobbies: Kayaking & Investing" },
    ],
  },
  {
    id: "person21",
    name: "Nicolas Oyague",
    portrait: "/photos/nicolas-oyague.jpg",
    facts: [
      { id: "p21f1", text: "Hometown: Lima, Peru" },
      { id: "p21f2", text: "Background: Economics & PM" },
      { id: "p21f3", text: "Has a fused tooth (two joined)" },
      { id: "p21f4", text: "Hobbies: Surfing & Dota 2" },
    ],
  },
  {
    id: "person22",
    name: "Jekeun Jung",
    portrait: "/photos/jekeun-jung.jpg",
    facts: [
      { id: "p22f1", text: "Hometown: Penn Valley, PA" },
      { id: "p22f2", text: "Undergrad: UMich (Economics)" },
      { id: "p22f3", text: "Has a black belt in Taekwondo" },
      { id: "p22f4", text: "Hobbies: Muay Thai & Elden Ring" },
    ],
  },
  {
    id: "person23",
    name: "Mick Yang",
    portrait: "/photos/mick-yang.jpg",
    facts: [
      { id: "p23f1", text: "Hometown: Singapore" },
      { id: "p23f2", text: "Undergrad: Oxford (Law)" },
      { id: "p23f3", text: "Obsessed with value-for-money food" },
      { id: "p23f4", text: "Prior Career: Boston Consulting Group" },
    ],
  },
  {
    id: "person24",
    name: "Daniel Lee",
    portrait: "/photos/daniel-lee.jpg",
    facts: [
      { id: "p24f1", text: "Hometown: China/Singapore" },
      { id: "p24f2", text: "Undergrad: UC San Diego" },
      { id: "p24f3", text: "Yearbook photo is 15 years old!" },
      { id: "p24f4", text: "Hobbies: Music & obsessive city walking" },
    ],
  },
  {
    id: "person25",
    name: "Qianyue Ding",
    portrait: "/photos/qianyue-ding.jpg",
    facts: [
      { id: "p25f1", text: "Hometown: Jiujiang, China" },
      { id: "p25f2", text: "Undergrad: Ohio State University" },
      { id: "p25f3", text: "TA'd for half of CIT courses in a year" },
      { id: "p25f4", text: "Hobbies: Xenoblade, Zelda, Pokémon" },
    ],
  },
  {
    id: "person26",
    name: "Suosi He",
    portrait: "/photos/suosi-he.jpg",
    facts: [
      { id: "p26f1", text: "Hometown: Xiamen, China" },
      { id: "p26f2", text: "Undergrad: Haverford College" },
      { id: "p26f3", text: "Took 2.5 gap years" },
      { id: "p26f4", text: "Hobbies: Backpacking & Cocktails" },
    ],
  },
  {
    id: "person27",
    name: "Emoo Wang",
    portrait: "/photos/emoo-wang.jpg",
    facts: [
      { id: "p27f1", text: "Hometown: Kunming, China" },
      { id: "p27f2", text: "Undergrad: Nanjing University" },
      { id: "p27f3", text: "Claim: \"Never have I ever felt awkward\"" },
      { id: "p27f4", text: "Hobbies: Pranks & Metal core Rock" },
    ],
  },
  {
    id: "person28",
    name: "Adie Naag",
    portrait: "/photos/adie-naag.jpg",
    facts: [
      { id: "p28f1", text: "Hometown: Quezon City, Philippines" },
      { id: "p28f2", text: "Background: Startup Founder" },
      { id: "p28f3", text: "Was in a TV talent show for kids" },
      { id: "p28f4", text: "Hobbies: Kart Racing & LEGO" },
    ],
  },
];

// Decoy facts - plausible but FALSE facts that don't apply to anyone
export const DECOY_FACTS: Fact[] = [
  { id: "decoy1", text: "Hometown: Sydney, Australia" },
  { id: "decoy2", text: "Former professional poker player" },
  { id: "decoy3", text: "Undergrad: Harvard University" },
  { id: "decoy4", text: "Worked as a chef in Paris" },
  { id: "decoy5", text: "Has a twin brother" },
  { id: "decoy6", text: "Climbed Mount Everest" },
  { id: "decoy7", text: "Competed in the Olympics for swimming" },
  { id: "decoy8", text: "Undergrad: Stanford University" },
  { id: "decoy9", text: "Published a sci-fi novel" },
  { id: "decoy10", text: "Hometown: Berlin, Germany" },
  { id: "decoy11", text: "Invented a popular crypto coin" },
  { id: "decoy12", text: "Background: Marine Biologist" },
  { id: "decoy13", text: "Can solve a Rubik's cube in 10 seconds" },
  { id: "decoy14", text: "Hometown: Tokyo, Japan" },
  { id: "decoy15", text: "Played varsity football in college" },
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
