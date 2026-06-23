# Create Site — AI Website Builder

A professional, browser-based website builder that lets you compose modern sites
visually and **export a complete, production-ready Next.js project** that runs and
deploys to Vercel with zero edits.

> Built like a focused blend of Framer / Webflow / Figma — a real visual editor on
> top of a clean code-generation engine. It is an honest, runnable foundation: the
> core editing + export loop works end-to-end, with extensible registries for the
> larger feature surface (3D, effects, animations, components).

## Run the builder

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # typecheck + production bundle
```

## What works end-to-end

- **Dashboard** — create 2D / 3D projects, start from templates, reopen recent
  projects (persisted to `localStorage`).
- **Visual editor** — left section library (search + category dropdown), center
  live canvas with **responsive device frames** (desktop / laptop / tablet / mobile +
  rotate) and **zoom**, right **properties panel** auto-generated from each section's
  field schema.
- **Editing** — drag a section from the library onto the canvas, reorder / duplicate /
  delete, inline-edit every text + style prop, live theme + effects.
- **Light / Dark themes** — two hand-tuned professional palettes (dark by default),
  refined indigo accent, adjustable radius and per-section colors.
- **AI Assistant** — describe a page ("generate a SaaS landing page", "add pricing")
  and it composes matching sections + palette (offline, deterministic).
- **Export Project** — generates a full Next.js 14 App Router project (TypeScript +
  Tailwind + Framer Motion + GSAP + Lenis, and React Three Fiber for 3D), previews
  every file, and downloads a ZIP. Also exports the project as JSON.

## Verified

The exported projects are **build-verified**: `scripts/verify-export.ts` syntax-checks
every emitted file, and both the 2D and 3D exports pass `next build` (static
generation, 4 routes) — see the commit notes. Exported markup is theme-aware via CSS
variables, so light and dark both render correctly.

```bash
npx vite-node scripts/verify-export.ts            # syntax-check all emitted files
npx vite-node scripts/emit-to-disk.ts 2d ./out    # emit a sample project to disk
```

## Architecture

```
src/
  types.ts                 # domain model (Project / Page / Block / SectionDef)
  store/useStore.ts        # Zustand store + localStorage persistence
  data/
    sections.tsx           # section registry: schema + live Preview + emit() source
    templates.ts           # dashboard starter templates
    demo.ts                # the premium demo page shown in every new project
  components/
    Dashboard.tsx          # landing / project hub
    Editor/                # TopBar, LeftSidebar, Canvas, RightPanel, Export, Assistant
  lib/export/
    generateProject.ts     # Project -> { path: contents } Next.js file map
    staticFiles.ts         # package.json, configs, globals, README, deployment docs
```

### Extending it

Every section is one entry in `src/data/sections.tsx` with three parts: an editable
field schema, a React `Preview`, and an `emit()` that returns the exported TSX. Add a
new object to the `SECTIONS` array and it appears in the library, the properties panel,
and the export automatically. The left-rail categories (Animations, 3D, Timeline,
Components, …) are wired as browsable registries ready to be deepened the same way.
