import type { Project } from "@/types";

/** Returns the dependency set, conditionally including 3D libs. */
function deps(project: Project) {
  // Every block type that emits a React-Three-Fiber component. MUST stay in sync
  // with the import injection in generateProject.ts (sectionComponent + PageScene).
  const threeTypes = ["hero-3d", "particles", "object3d", "shader-bg", "particle-morph", "shader-hero", "shader-lines-hero", "futuristic-hero", "lunar-hero", "ballpit-hero", "glsl-hills-hero", "eathan-hero", "quantum-hero", "cripton-hero", "ocean-night", "snow-scene", "under-ocean", "beach-scene", "pond-reflect", "leaf-drops", "leaf-drops-side", "campfire-scene", "firewall-scene", "lava-scene", "waterfall-scene", "sign-in-flow", "sharingan-hero"];
  const sceneNeeds3d = !!project.scene && ["object", "particles", "shader"].includes(project.scene.type); // not "image"/"none"
  const blockNeeds3d = (b: { type: string; children?: { type: string }[] }) =>
    threeTypes.includes(b.type) || (b.children ?? []).some((c) => c.type === "el-object3d");
  const uses3d = sceneNeeds3d || project.pages.some((p) => p.blocks.some(blockNeeds3d));
  const base: Record<string, string> = {
    next: "14.2.5",
    react: "18.3.1",
    "react-dom": "18.3.1",
    "framer-motion": "11.3.19",
    gsap: "3.12.5",
    lenis: "1.1.6",
    clsx: "2.1.1",
    "lucide-react": "0.424.0",
  };
  if (uses3d) {
    base["three"] = "0.166.1";
    base["@react-three/fiber"] = "8.16.8";
    base["@react-three/drei"] = "9.108.3";
  }
  const dev: Record<string, string> = {
    typescript: "5.5.4",
    "@types/node": "20.14.12",
    "@types/react": "18.3.3",
    "@types/react-dom": "18.3.0",
    autoprefixer: "10.4.19",
    postcss: "8.4.40",
    tailwindcss: "3.4.7",
    "@tailwindcss/container-queries": "0.1.1",
    eslint: "8.57.0",
    "eslint-config-next": "14.2.5",
  };
  if (uses3d) dev["@types/three"] = "0.166.0";
  return { base, dev, uses3d };
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project";

export function packageJson(project: Project): string {
  const { base, dev } = deps(project);
  const sorted = (o: Record<string, string>) =>
    Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  return JSON.stringify(
    {
      name: slugify(project.name),
      version: "0.1.0",
      private: true,
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        lint: "next lint",
      },
      dependencies: sorted(Object.fromEntries(Object.entries(base).map(([k, v]) => [k, "^" + v]))),
      devDependencies: sorted(Object.fromEntries(Object.entries(dev).map(([k, v]) => [k, "^" + v]))),
    },
    null,
    2
  );
}

/** Minimal lockfile-v3 root so the checklist item exists; `npm install` reconciles the tree. */
export function packageLock(project: Project): string {
  const { base, dev } = deps(project);
  const name = slugify(project.name);
  return JSON.stringify(
    {
      name,
      version: "0.1.0",
      lockfileVersion: 3,
      requires: true,
      packages: {
        "": {
          name,
          version: "0.1.0",
          dependencies: Object.fromEntries(Object.entries(base).map(([k, v]) => [k, "^" + v])),
          devDependencies: Object.fromEntries(Object.entries(dev).map(([k, v]) => [k, "^" + v])),
        },
      },
    },
    null,
    2
  );
}

export const nextConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
`;

export const tsconfig = `{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
`;

export const nextEnv = `/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.
`;

export const postcssConfig = `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;

export const tailwindConfig = (primary: string) => `import type { Config } from "tailwindcss";
import containerQueries from "@tailwindcss/container-queries";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "${primary}" },
      },
      keyframes: {
        aurora: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-5%,5%) scale(1.2)" },
        },
      },
      animation: { aurora: "aurora 12s ease-in-out infinite" },
    },
  },
  // container queries: sections respond to their container width on every device
  plugins: [containerQueries],
};

export default config;
`;

export const eslintrc = `{
  "extends": "next/core-web-vitals"
}
`;

export const gitignore = `# dependencies
/node_modules
/.pnp
.pnp.js

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
`;

export const vercelJson = `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs"
}
`;

/** Build the CSS-variable declarations for one palette (light or dark mode). */
function paletteVars(p: { scheme: "light" | "dark"; bg: string; fg: string; muted: string; primary: string; radius: number }) {
  return `  color-scheme: ${p.scheme};
  --bg: ${p.bg};
  --fg: ${p.fg};
  --muted: ${p.muted};
  --primary: ${p.primary};
  --card: ${p.fg}0d;
  --border: ${p.fg}1f;
  --radius: ${p.radius}px;`;
}

export const globalsCss = (project: Project) => {
  const t = project.theme;
  // light themes (bright background) flip the color-scheme + card tints
  const isLight = isLightHex(t.background);
  const toggle = project.themeToggle;

  // Palette pair used by the site-wide dark/light toggle. The chosen theme keeps
  // its designed palette for its natural mode; the opposite mode is derived.
  const themeSide = { scheme: (isLight ? "light" : "dark") as "light" | "dark", bg: t.background, fg: t.foreground, muted: t.muted, primary: t.primary, radius: t.radius };
  const oppositeSide = isLight
    ? { scheme: "dark" as const, bg: "#08080c", fg: "#f4f4f6", muted: "#9498a6", primary: t.primary, radius: t.radius }
    : { scheme: "light" as const, bg: "#f4f4f6", fg: "#0f0f13", muted: "#5b5b66", primary: t.primary, radius: t.radius };
  const lightSide = isLight ? themeSide : oppositeSide;
  const darkSide = isLight ? oppositeSide : themeSide;

  if (toggle?.enabled) {
    const defaultSide = toggle.defaultMode === "light" ? lightSide : darkSide;
    return `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
${paletteVars(defaultSide)}
}
html.light {
${paletteVars(lightSide)}
}
html.dark {
${paletteVars(darkSide)}
}
${cssTail(t.font)}`;
  }

  return `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
${paletteVars(themeSide)}
}
${cssTail(t.font)}`;
};

/** Shared html/body/lenis rules appended after the palette declarations. */
function cssTail(font: string) {
  return `
html {
  scroll-behavior: smooth;
  background: var(--bg);
  transition: background 0.4s ease;
}

body {
  /* transparent so an optional page-wide 3D/shader scene can show through */
  background: transparent;
  color: var(--fg);
  font-family: "${font}", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Smooth-scroll (Lenis) helper */
html.lenis,
html.lenis body {
  height: auto;
}
.lenis.lenis-smooth {
  scroll-behavior: auto !important;
}
`;
}

/** Rough luminance check so light themes get the right color-scheme. */
function isLightHex(hex: string): boolean {
  const m = hex.replace("#", "");
  if (m.length < 6) return false;
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

export function readme(project: Project): string {
  const uses3d = deps(project).uses3d;
  return `# ${project.name}

> Generated with **Create Site** — a visual website builder that exports clean, production-ready Next.js.

A ${project.mode.toUpperCase()} website built with the Next.js App Router, TypeScript, Tailwind CSS, Framer Motion${
    uses3d ? ", and React Three Fiber" : ""
  }.

## Getting started

\`\`\`bash
npm install
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000).

## Production build

\`\`\`bash
npm install
npm run build
npm run start
\`\`\`

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Vercel auto-detects Next.js — just click **Deploy**.

Or deploy from the CLI:

\`\`\`bash
npm i -g vercel
vercel
\`\`\`

## Project structure

\`\`\`
app/                 # App Router pages + layout + global styles
components/
  sections/          # One reusable component per section on your pages
  effects/           # Cursor, animated background, smooth scroll${uses3d ? "\n  three/             # React Three Fiber scene" : ""}
lib/                 # Utilities
public/              # Static assets (favicon, etc.)
\`\`\`

## Where to add your logic

Buttons and forms include clearly marked hooks:

\`\`\`tsx
// Button Click Event
onClick={() => console.log("Button Clicked")}

// Add your custom code here
\`\`\`

Search the codebase for \`Add your custom code here\` to find every extension point.

## Pages

${project.pages.map((p) => `- \`/${p.slug}\` — ${p.name} (${p.blocks.length} sections)`).join("\n")}

---

Built with ❤️ using Create Site.
`;
}
