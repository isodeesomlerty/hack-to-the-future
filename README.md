# Hack to the Future - MCIT Hackathon 2026

**Live Site:** https://hack-to-the-future-khaki.vercel.app/
**Repository:** https://github.com/isodeesomlerty/hack-to-the-future

## Getting Started

### Setup
```bash
git clone https://github.com/isodeesomlerty/hack-to-the-future.git
cd hack-to-the-future
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application running.

## Project Structure

```
src/
├── app/           # Pages and routing
├── components/    # Reusable React components
├── lib/           # Utility functions and helpers
└── types/         # TypeScript type definitions
```

**Note:** Refer to `CLAUDE.md` for detailed conventions and AI assistant context.

## Development Workflow

### Before Starting Work
```bash
git pull  # Get latest changes
```

### Before Pushing Changes
```bash
npm run build  # Verify no build errors
git add .
git commit -m "Descriptive message"
git push
```

The site auto-deploys to Vercel upon push to main. Check deployment status at [Vercel Dashboard](https://vercel.com).

## Creating Features

- **New Page:** Create `src/app/[route-name]/page.tsx`
- **New Component:** Add to `src/components/`
- **API Route:** Create `src/app/api/[endpoint]/route.ts`
- **Environment Variables:** Add to `.env.local` (never commit this file)

## Team Guidelines

### Coordination
- Claim features/pages in team chat before starting
- Work on separate routes to minimize conflicts
- Communicate before modifying shared files (`layout.tsx`, `globals.css`, `lib/`)
- Pull frequently to stay synchronized

### Critical Rules
1. **Always run `npm run build` before pushing** - broken builds break deployment
2. **Never commit `.env.local` or secrets**
3. **If deployment fails, address immediately**

### Working with AI Assistants
- Reference `CLAUDE.md` for project context
- Be specific with requirements
- Ask AI to explain unfamiliar code
- Request AI to check for potential issues

## Quick Reference

```bash
npm run dev    # Start development server
npm run build  # Build and type-check (run before pushing)
npm run lint   # Check code quality
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot find module" | Missing import statement |
| Type errors | Ask AI to fix TypeScript types |
| Build fails locally | Fix errors before pushing |
| Merge conflicts | Coordinate with team member |

For additional help, consult team chat with error messages and attempted solutions.
