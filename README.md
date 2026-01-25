# True Scoop

A retro arcade-style trivia game that helps classmates learn fun facts about each other in an interactive and engaging way.

![True Scoop Gameplay](public/assets/screenshots/gameplay1.png)
![True Scoop Gameplay](public/assets/screenshots/gameplay2.png)

## The Problem

The MCIT course directory is amazingly detailed, but there's so much information that nobody can absorb it all at once. Starting a new cohort means dozens of new faces and hundreds of facts to remember. Traditional introductions can feel awkward or forgettable. We wanted to make a game that was fun *and* helped you get to know your classmates.

## Inspiration

Our inspiration came from two places: **classic retro arcade games** (Space Invaders, Pac-Man) and a fictional mascot we created — **Root, the ENIAC Mouser**.

Root is the great-great-grandkitten of the cat that supposedly chased mice out of the original ENIAC machine right here at Penn. He loves clean code and warm servers, and he's noticed the cohort needs help debugging their social lives.

## What It Does

Similar to the classic iOS game *Scoops*, players control a character at the bottom of the screen, moving side-to-side to catch falling ice cream scoops. Each scoop contains a fact about a classmate (whose pixel-art sprite appears on screen). Catch the true facts to build your cone and score points; catch false ones and you lose a life.

### Game Mechanics

- 🍦 **Ice Cream Scoop** — correct facts about your classmates
- 🍒 **Cherry** — restores health
- 🌶️ **Pepper** — instant game over

### Scoring System

- **Perfect Match** (+15 pts): Catch a fact with the correct color
- **Partial Match** (+10 pts): Catch the right fact but wrong color
- **Wrong Catch**: Lose a life for catching decoy facts

### Features

- **28 Real Classmates**: Features actual MCIT cohort members with real facts
- **Arcade Aesthetic**: Retro pixel art, sound effects, and visual explosions
- **Original Soundtrack**: Background music for the landing page and gameplay

### Controls

- **Arrow Keys** or **A/D**: Move left/right
- **ESC**: Pause game

> 🐱 *Psst... Root hid something for the curious. Keep your eyes on the edges.*

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Audio**: Web Audio API for low-latency sound effects and background music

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

[[Video link](https://www.youtube.com/watch?v=erVZtG1V-KU)]

## Team

* Iso Deesomlert
* Vincent Huang
* Isaac Lee
* Daniel Seymour

---

Built with ❤️ at MCIT Hackathon 2026
