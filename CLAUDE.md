# CLAUDE.md - AI Assistant Context

This file provides context for AI coding assistants (Claude Code, Cursor, Copilot, etc.) working on this hackathon project.

## Project Overview

**What**: MCIT Hackathon 2026 project  
**Stack**: Next.js 14 (App Router) + TypeScript + Tailwind CSS  
**Deployment**: Vercel (auto-deploys from main branch)

## Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout (shared across all pages)
│   ├── page.tsx            # Homepage (/)
│   ├── globals.css         # Global styles + Tailwind
│   └── [feature]/          # Feature routes (create as needed)
│       └── page.tsx
├── components/             # Reusable React components
│   ├── ui/                 # Basic UI components (buttons, inputs, cards)
│   └── [feature]/          # Feature-specific components
├── lib/                    # Utilities, helpers, API clients
│   └── utils.ts            # Shared utility functions
└── types/                  # TypeScript type definitions
    └── index.ts            # Shared types
```

## Conventions

### File Naming
- Components: PascalCase (`UserCard.tsx`)
- Utilities/hooks: camelCase (`useAuth.ts`, `formatDate.ts`)
- Pages: lowercase with hyphens (`user-profile/page.tsx`)

### Component Pattern
```tsx
// Prefer named exports for components
export function ComponentName({ prop1, prop2 }: ComponentProps) {
  return (...)
}

// Define props interface above or inline
interface ComponentProps {
  prop1: string;
  prop2?: number;
}
```

### Styling
- Use Tailwind classes directly on elements
- For repeated patterns, create components rather than @apply
- Dark mode: use `dark:` prefix (e.g., `dark:bg-gray-900`)

### State Management
- Start with React useState/useContext
- Only add external state management if genuinely needed

## Common Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build (run this to check for errors)
npm run lint     # Check for issues
```

## Adding New Features

1. **New page**: Create `src/app/[route-name]/page.tsx`
2. **New component**: Add to `src/components/` (ui/ for generic, feature-name/ for specific)
3. **New API route**: Create `src/app/api/[endpoint]/route.ts`

### API Route Pattern
```tsx
// src/app/api/example/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'Hello' });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({ received: body });
}
```

## Environment Variables

- Create `.env.local` for local secrets (never commit)
- Reference with `process.env.VARIABLE_NAME`
- For client-side access, prefix with `NEXT_PUBLIC_`

## Deployment Notes

- **Vercel auto-deploys** from the main branch
- Run `npm run build` locally before pushing to catch errors
- Check Vercel dashboard for deployment logs if something fails

## Team Coordination

When multiple people are vibe-coding:
1. Work on separate features/routes when possible
2. Communicate before modifying shared files (layout.tsx, globals.css, lib/)
3. Pull before starting work, push frequently
4. If AI suggests conflicting patterns, defer to what's already in the codebase

---

**Update this file** as the project evolves. Add notes about:
- External APIs you're using
- Data models/types
- Any architectural decisions made during the hackathon
