import { nanoid } from "nanoid";
import type { Project, SiteMode } from "@/types";
import { getSection } from "@/data/sections";
import { defaultTheme, newProject } from "@/store/useStore";

function block(type: string, overrides: Record<string, any> = {}) {
  const def = getSection(type)!;
  return { id: nanoid(8), type, props: { ...def.defaults, ...overrides } };
}

/**
 * The premium landing page that greets every new project so the canvas is
 * never empty. 2D and 3D modes get a tailored starting composition.
 */
export function buildDemoProject(name: string, mode: SiteMode): Project {
  const base = newProject(name, mode);
  const theme = defaultTheme("minimal");

  // a little entrance motion so View mode feels alive out of the box
  const fadeUp = { _anim: "fade-up", _animDur: 0.7, _animDelay: 0 };

  const blocks =
    mode === "3d"
      ? [
          block("navbar", { brand: "Nebula" }),
          block("object3d", { shape: "torusKnot", color: theme.primary }),
          block("stats", fadeUp),
          block("features-grid", { title: "Built for the third dimension", ...fadeUp }),
          block("particles", { color: "#a78bfa", count: 3000 }),
          block("gallery", { title: "Scenes", seed: "nebula", ...fadeUp }),
          block("cta", { title: "Step into your world", ...fadeUp }),
          block("footer", { brand: "Nebula", tagline: "Immersive WebGL, exported as real React Three Fiber." }),
        ]
      : [
          block("navbar"),
          block("hero-center"),
          block("logos", fadeUp),
          block("features-grid", fadeUp),
          block("stats", fadeUp),
          block("hero-split", { title: "Move fast without breaking design", _anim: "slide-right", _hover: "lift" }),
          block("pricing", fadeUp),
          block("testimonials", fadeUp),
          block("faq", fadeUp),
          block("cta", { _anim: "zoom-in" }),
          block("footer"),
        ];

  return {
    ...base,
    theme,
    pages: [{ id: base.pages[0].id, name: "Home", slug: "", blocks }],
  };
}
