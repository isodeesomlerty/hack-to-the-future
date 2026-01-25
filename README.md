# True Scoop

A retro arcade-style trivia game that helps classmates learn fun facts about each other in an interactive and engaging way.

## The Problem

Starting a new class or joining a new cohort can be challenging when it comes to getting to know your classmates. Learning facts about the people around you is important for building connections, but traditional introductions can feel awkward or forgettable. **True Scoop** transforms this social challenge into an entertaining game where players naturally absorb information about their peers while having fun.

## How It Works

In True Scoop, you control an ice cream cone at the bottom of the screen. Colorful ice cream scoops fall from above, each displaying a fact about one of your classmates. Your goal is to catch the scoops that contain **true facts** about the currently displayed person while avoiding false decoys.

### Gameplay Features

- **Fact Matching**: Each round features a classmate with 4 unique facts (hometown, school, hobbies, fun facts). Catch the falling scoops that match!
- **Scoring System**:
  - **Perfect Match** (+15 pts): Catch a fact with the correct color
  - **Partial Match** (+10 pts): Catch the right fact but wrong color
  - **Wrong Catch**: Lose a life for catching decoy facts
- **Power-ups & Hazards**:
  - **Cherries**: Catch these for +1 life
  - **Peppers**: Avoid at all costs - instant game over!
- **28 Real Classmates**: Features actual MCIT cohort members with real facts
- **Arcade Aesthetic**: Retro pixel art, sound effects, and visual explosions

### Controls

- **Arrow Keys** or **A/D**: Move left/right
- **ESC**: Pause game

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Audio**: Web Audio API for low-latency sound effects and background music
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/isodeesomlerty/hack-to-the-future.git
   cd hack-to-the-future
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Video Presentation

[Video link placeholder - to be added]

## Team

Iso Deesomlert
Vincent Huang
Isaac Lee
Daniel Seymour

## License

This project was created for the MCIT Hackathon 2026.
