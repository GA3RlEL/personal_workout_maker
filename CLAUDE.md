# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build
npm run lint     # ESLint
```

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS v4)
- **lucide-react** for all icons
- **Supabase** — backend, to be added later (auth, database, storage)
- PWA — manifest at `public/manifest.json`, metadata in `src/app/layout.tsx`

## Architecture

```
src/
  app/
    layout.tsx          # Root layout — PWA metadata, global font (Geist), dark bg
    globals.css         # CSS variables: --background, --surface, --border, --muted, --accent
    page.tsx            # Dashboard (Home)
    workouts/page.tsx   # Workout list + active program
    create/page.tsx     # Create workout — Manual or AI Generate mode
    progress/page.tsx   # Stats, volume chart, PRs
    profile/page.tsx    # User settings + body stats
    session/page.tsx    # Active workout session — set logging, rest timer
  components/
    AppShell.tsx        # Wraps page content + renders BottomNav, handles pb-20 scroll offset
    BottomNav.tsx       # Fixed bottom nav with 5 tabs; Create tab has elevated white circle button
```

All pages (except `/session`) must be wrapped in `<AppShell>`. The session page uses a custom full-screen layout without BottomNav.

## Design system

- Background: `#0a0a0a`, cards: `#111`, borders: `#222`, muted text: `#555`
- Primary action: white bg (`bg-white text-black`) with `rounded-full` or `rounded-2xl`
- Cards: `bg-[#111] border border-[#222] rounded-2xl`
- Section headings: `text-xs text-[#555] uppercase tracking-widest font-medium`
- No colors other than white/black/grays — strict monochromatic palette
