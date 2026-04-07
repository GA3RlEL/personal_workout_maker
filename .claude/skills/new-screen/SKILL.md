---
name: new-screen
description: Creates a new PWA screen following the project's black minimalist design system. Use when the user asks to add a new page or screen to the app.
allowed-tools: Write Bash Read
argument-hint: <screen-name> [description]
---

Create a new Next.js App Router page for this PWA project.

## Arguments
- `$0` — screen name in kebab-case (e.g. `exercise-detail`), used as the route segment
- `$ARGUMENTS` — full argument string, may include a short description of what the screen should contain

## Steps

1. Create the directory `src/app/$0/` and write `page.tsx` inside it.
2. If the screen needs client-side interactivity (useState, events), add `"use client";` at the top.
3. Wrap content in `<AppShell>` (import from `@/components/AppShell`) unless the screen is a full-screen overlay like the session page.
4. Follow the design system strictly:
   - Outer padding: `px-5 pt-12 pb-4`
   - Page title: `<h1 className="text-3xl font-semibold tracking-tight mb-8">`
   - Cards: `bg-[#111] border border-[#222] rounded-2xl p-5`
   - Section labels: `text-xs text-[#555] uppercase tracking-widest font-medium`
   - Primary button: `bg-white text-black font-semibold py-4 rounded-2xl hover:bg-neutral-200 transition-colors`
   - Muted text: `text-[#555]`
   - NO colors other than white/black/grays
5. Use icons from `lucide-react` only.
6. Populate the screen with realistic placeholder content based on `$ARGUMENTS`.
7. After writing the file, add the new route to `BottomNav.tsx` **only** if it should appear in the main navigation. Otherwise skip this step.

## Output

After creating the file, confirm the route path and briefly describe what was added.
