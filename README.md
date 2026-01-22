# Hackathon Starter

Ready-to-deploy Next.js starter for MCIT Hackathon 2026.

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd hackathon-starter
npm install
```

### 2. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see it working.

### 3. Deploy to Vercel

**First time setup:**
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "Add New Project"
3. Import this repository
4. Click "Deploy" (no configuration needed)

**After that:** Every push to `main` auto-deploys.

## Before Pushing Code

Always run:

```bash
npm run build
```

This catches TypeScript and build errors before they break the deployment.

## Project Structure

```
src/
├── app/           # Pages and routes
├── components/    # React components
├── lib/           # Utilities and helpers
└── types/         # TypeScript types
```

See `CLAUDE.md` for detailed conventions and AI assistant context.

## Adding Features

**New page:** Create `src/app/your-route/page.tsx`

**New component:** Add to `src/components/`

**Environment variables:** Create `.env.local` (see `.env.example`)

## Team Workflow

1. Pull latest: `git pull`
2. Work on your feature
3. Test build: `npm run build`
4. Commit and push
5. Check Vercel dashboard for deploy status
