// Shared animation system for storytelling overlays — used live in the editor/preview
// AND embedded verbatim into the exported app (CSS string + self-contained helpers),
// so both render identically. Keep helpers annotation-light (see elStyle.ts note).

/** Dropdown options for the element "Animation" field. */
export const EL_ANIMS = [
  { id: "none", label: "None" },
  // reveal-on-scroll (play once when the element enters the viewport)
  { id: "fade", label: "Fade in" },
  { id: "rise", label: "Rise up" },
  { id: "fall", label: "Drop down" },
  { id: "left", label: "Slide from left" },
  { id: "right", label: "Slide from right" },
  { id: "zoom", label: "Zoom in" },
  { id: "blur", label: "Blur reveal" },
  { id: "flip", label: "3D flip" },
  { id: "rotate", label: "Rotate in" },
  { id: "mask", label: "Mask reveal" },
  { id: "words", label: "Word by word" },
  { id: "letters", label: "Letter by letter" },
  { id: "type", label: "Typewriter" },
  // continuous (loop forever)
  { id: "float", label: "Float (loop)" },
  { id: "pulse", label: "Pulse (loop)" },
  { id: "glow", label: "Glow (loop)" },
  { id: "flicker", label: "Neon flicker (loop)" },
  { id: "shine", label: "Shine sweep (loop)" },
];

/** Anims whose text is split into per-token spans for a staggered reveal. */
export function isSplitAnim(a: any): boolean {
  return a === "words" || a === "letters" || a === "type";
}
/** Anims that loop forever (no scroll trigger needed). */
export function isLoopAnim(a: any): boolean {
  return a === "float" || a === "pulse" || a === "glow" || a === "flicker" || a === "shine";
}

/** Split text into tokens for a split-anim. SELF-CONTAINED. */
export function splitTokens(text: any, anim: any): string[] {
  var s = String(text == null ? "" : text);
  if (anim === "words") return s.split(/(\s+)/);
  return s.split("");
}

/** The global stylesheet powering every animation + marquee + cursor + progress bar.
 *  Injected once (a <style> tag) in both the live preview and the exported app. */
export const ANIM_CSS = `
.sa-anim{opacity:0;will-change:transform,opacity,filter;}
.sa-anim.sa-in{opacity:1;}
.sa-fade.sa-in{animation:sa-fade var(--sa-dur,.8s) ease both;}
.sa-rise.sa-in{animation:sa-rise var(--sa-dur,.8s) cubic-bezier(.2,.8,.2,1) both;}
.sa-fall.sa-in{animation:sa-fall var(--sa-dur,.8s) cubic-bezier(.2,.8,.2,1) both;}
.sa-left.sa-in{animation:sa-left var(--sa-dur,.8s) cubic-bezier(.2,.8,.2,1) both;}
.sa-right.sa-in{animation:sa-right var(--sa-dur,.8s) cubic-bezier(.2,.8,.2,1) both;}
.sa-zoom.sa-in{animation:sa-zoom var(--sa-dur,.8s) cubic-bezier(.2,.8,.2,1) both;}
.sa-blur.sa-in{animation:sa-blur var(--sa-dur,.9s) ease both;}
.sa-flip.sa-in{animation:sa-flip var(--sa-dur,.9s) ease both;transform-style:preserve-3d;}
.sa-rotate.sa-in{animation:sa-rotate var(--sa-dur,.9s) cubic-bezier(.2,.8,.2,1) both;}
.sa-mask.sa-in{animation:sa-mask var(--sa-dur,1s) cubic-bezier(.7,0,.3,1) both;}
@keyframes sa-fade{from{opacity:0}to{opacity:1}}
@keyframes sa-rise{from{opacity:0;transform:translateY(42px)}to{opacity:1;transform:none}}
@keyframes sa-fall{from{opacity:0;transform:translateY(-42px)}to{opacity:1;transform:none}}
@keyframes sa-left{from{opacity:0;transform:translateX(-60px)}to{opacity:1;transform:none}}
@keyframes sa-right{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:none}}
@keyframes sa-zoom{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes sa-blur{from{opacity:0;filter:blur(18px)}to{opacity:1;filter:blur(0)}}
@keyframes sa-flip{from{opacity:0;transform:perspective(800px) rotateX(85deg)}to{opacity:1;transform:perspective(800px) rotateX(0)}}
@keyframes sa-rotate{from{opacity:0;transform:rotate(-12deg) scale(.85)}to{opacity:1;transform:none}}
@keyframes sa-mask{from{opacity:1;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}
/* split (per-token) — tokens start hidden, reveal when parent gets .sa-in */
.sa-split .sa-tok{display:inline-block;opacity:0;white-space:pre;}
.sa-split.sa-words .sa-tok{transform:translateY(.5em);}
.sa-split.sa-letters .sa-tok,.sa-split.sa-type .sa-tok{transform:none;}
.sa-split.sa-in .sa-tok{animation:sa-tokin .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*var(--sa-stagger,60ms));}
.sa-split.sa-type.sa-in .sa-tok{animation:sa-typein .01s steps(1) both;animation-delay:calc(var(--i,0)*var(--sa-stagger,55ms));}
.sa-split.sa-type.sa-in::after{content:"";display:inline-block;width:.06em;height:1em;margin-left:.04em;background:currentColor;vertical-align:-.05em;animation:sa-caret .8s steps(1) infinite;}
@keyframes sa-tokin{from{opacity:0;transform:translateY(.5em)}to{opacity:1;transform:none}}
@keyframes sa-typein{from{opacity:0}to{opacity:1}}
@keyframes sa-caret{50%{opacity:0}}
/* continuous loops */
.sa-float{animation:sa-floatk 4s ease-in-out infinite;}
.sa-pulse{animation:sa-pulsek 2.4s ease-in-out infinite;}
.sa-glow{animation:sa-glowk 2.2s ease-in-out infinite;}
.sa-flicker{animation:sa-flickerk 3.2s linear infinite;}
.sa-shine{position:relative;overflow:hidden;}
.sa-shine::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-18deg);animation:sa-shinek 3.4s ease-in-out infinite;}
@keyframes sa-floatk{0%,100%{transform:translateY(-6px)}50%{transform:translateY(6px)}}
@keyframes sa-pulsek{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes sa-glowk{0%,100%{filter:drop-shadow(0 0 2px currentColor)}50%{filter:drop-shadow(0 0 14px currentColor)}}
@keyframes sa-flickerk{0%,19%,21%,55%,57%,100%{opacity:1}20%,56%{opacity:.4}}
@keyframes sa-shinek{0%{left:-60%}60%,100%{left:140%}}
/* infinite marquee */
.sa-marquee{display:flex;overflow:hidden;width:100%;-webkit-mask-image:var(--sa-mask,none);mask-image:var(--sa-mask,none);}
.sa-marquee-track{display:flex;flex:0 0 auto;gap:var(--sa-gap,3rem);padding-right:var(--sa-gap,3rem);animation:sa-marq var(--sa-mdur,22s) linear infinite;}
.sa-marquee.sa-rev .sa-marquee-track{animation-direction:reverse;}
.sa-marquee:hover .sa-marquee-track{animation-play-state:paused;}
@keyframes sa-marq{from{transform:translateX(0)}to{transform:translateX(-100%)}}
/* galleries */
.sa-gal-grid{display:grid;grid-template-columns:repeat(var(--sa-cols,3),1fr);gap:12px;}
.sa-gal-masonry{columns:var(--sa-cols,3);column-gap:12px;}
.sa-gal-masonry>img{width:100%;margin:0 0 12px;display:block;break-inside:avoid;}
.sa-gal-strip{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;}
.sa-gal-strip>img{flex:0 0 auto;height:220px;width:auto;scroll-snap-align:center;}
.sa-gal img{border-radius:14px;object-fit:cover;box-shadow:0 18px 50px -20px rgba(0,0,0,.6);transition:transform .4s ease,filter .4s ease;}
.sa-gal.sa-hoverzoom:hover img{filter:blur(2px) brightness(.7);}
.sa-gal.sa-hoverzoom img:hover{transform:scale(1.06);filter:none;}
/* scroll progress bar */
.sa-progress{position:fixed;top:0;left:0;height:3px;width:0%;background:linear-gradient(90deg,#6366f1,#22d3ee);z-index:120;transition:width .08s linear;}
/* custom cursor spotlight */
.sa-cursor{position:fixed;top:0;left:0;width:480px;height:480px;border-radius:50%;pointer-events:none;z-index:110;transform:translate(-50%,-50%);background:radial-gradient(circle,rgba(120,140,255,.16),transparent 60%);mix-blend-mode:screen;transition:opacity .3s;}
@media (prefers-reduced-motion:reduce){.sa-anim,.sa-anim *{animation:none!important;opacity:1!important;clip-path:none!important;filter:none!important;transform:none!important;}}
`;
