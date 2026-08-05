"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

interface Row { num: string; label: string; }
interface BoomerangHeroProps {
  brand?: string;
  navLinks?: string[];
  navCta?: string;
  heading1?: string;
  heading2?: string;
  subtitle?: string;
  heroCta?: string;
  video?: string;
  panelLabel?: string;
  panelHeadingA?: string;
  panelHeadingB?: string;
  panelBody?: string;
  rows?: Row[];
}

const BOOM_CSS =
  "@font-face{font-family:'P22 Mackinac W01 Book';src:url('https://db.onlinewebfonts.com/c/9d4d074c9335825a23cce178ee03b498?family=P22+Mackinac+W01+Book') format('woff2');font-display:swap}" +
  ".boom-serif{font-family:'P22 Mackinac W01 Book',Georgia,serif}" +
  ".boom-scope{font-family:'Inter',sans-serif;-webkit-font-smoothing:antialiased}";

function useBoomStyle() {
  useEffect(() => {
    if (!document.getElementById("boom-style")) {
      const s = document.createElement("style");
      s.id = "boom-style";
      s.textContent = BOOM_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("boom-inter")) {
      const l = document.createElement("link");
      l.id = "boom-inter";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap";
      document.head.appendChild(l);
    }
    if (!document.getElementById("boom-mackinac")) {
      const l = document.createElement("link");
      l.id = "boom-mackinac";
      l.rel = "stylesheet";
      l.href = "https://db.onlinewebfonts.com/c/9d4d074c9335825a23cce178ee03b498?family=P22+Mackinac+W01+Book";
      document.head.appendChild(l);
    }
  }, []);
}

const Logo = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 256 256" fill="currentColor" className={className} aria-hidden>
    <path d="M 144 256 L 27.598 256 L 144 139.598 Z M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z M 0 204.402 L 0 112 L 92.402 112 Z" />
  </svg>
);

/** Boomerang video background: capture the clip's frames, then ping-pong them on a canvas. */
function BoomerangVideoBg({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLCanvasElement[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let stopped = false;
    let lastT = -1;
    const capW = 960;

    const capture = () => {
      if (stopped) return;
      if (video.readyState >= 2 && video.currentTime !== lastT) {
        lastT = video.currentTime;
        const ratio = video.videoHeight / (video.videoWidth || 1);
        const w = Math.min(capW, video.videoWidth || capW);
        const h = Math.round(w * ratio);
        const off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        const octx = off.getContext("2d");
        if (octx) {
          octx.drawImage(video, 0, 0, w, h);
          framesRef.current.push(off);
        }
      }
    };

    const vAny = video as unknown as { requestVideoFrameCallback?: (cb: () => void) => number };
    const useRVFC = typeof vAny.requestVideoFrameCallback === "function";
    let rafId = 0;
    const loopCapture = () => {
      capture();
      if (stopped) return;
      if (useRVFC) vAny.requestVideoFrameCallback!(loopCapture);
      else rafId = requestAnimationFrame(loopCapture);
    };

    const onEnded = () => {
      stopped = true;
      if (framesRef.current.length > 1) {
        const first = framesRef.current[0];
        canvas.width = first.width;
        canvas.height = first.height;
        setReady(true);
      }
    };

    const onCanPlay = () => {
      video.play().catch(() => {});
      if (useRVFC) vAny.requestVideoFrameCallback!(loopCapture);
      else rafId = requestAnimationFrame(loopCapture);
    };

    video.addEventListener("canplay", onCanPlay, { once: true });
    video.addEventListener("ended", onEnded);
    return () => {
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener("ended", onEnded);
    };
  }, [src]);

  // ping-pong playback once frames are ready
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const frames = framesRef.current;
    let idx = 0;
    let dir = 1;
    let last = 0;
    const interval = 1000 / 30;
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < interval) return;
      last = now;
      const f = frames[idx];
      if (f) ctx.drawImage(f, 0, 0, canvas.width, canvas.height);
      idx += dir;
      if (idx >= frames.length - 1) { idx = frames.length - 1; dir = -1; }
      else if (idx <= 0) { idx = 0; dir = 1; }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  return (
    <div className="absolute inset-0 z-0 origin-top scale-[1.15] overflow-hidden">
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        className="h-full w-full object-cover object-top"
        style={{ display: ready ? "none" : "block" }}
      />
      <canvas ref={canvasRef} className="h-full w-full object-cover object-top" style={{ display: ready ? "block" : "none" }} />
    </div>
  );
}

/** Boomerang — full-viewport light landing: boomerang video bg, transparent nav,
 *  serif hero, and a bottom "What do we do?" glass info panel. */
export default function BoomerangHero({
  brand = "Boomerang",
  navLinks = ["Product", "Solutions", "Pricing", "Company"],
  navCta = "Book A Demo",
  heading1 = "Build lasting",
  heading2 = "relationships.",
  subtitle = "Conversational AI platform for modern financial institutions — agents that handle the full borrower lifecycle across email, SMS, and voice.",
  heroCta = "Book A Demo",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260715_090628_7052d8a6-a094-4341-a4a2-ad58493a67a9.mp4",
  panelLabel = "WHAT DO WE DO?",
  panelHeadingA = "Conversations that",
  panelHeadingB = "build momentum",
  panelBody = "Conversational AI built for regulated financial institutions. Agents that hold a real conversation, plug into the systems you run, and show their work.",
  rows = [
    { num: "01", label: "Conversational" },
    { num: "02", label: "Connected" },
    { num: "03", label: "Compliant" },
  ],
}: BoomerangHeroProps) {
  useBoomStyle();
  const hrefFor = (l: string) => "#" + l.toLowerCase();

  return (
    <section className="boom-scope relative flex h-screen w-full flex-col items-center overflow-hidden bg-white" style={{ color: "#191919" }}>
      <BoomerangVideoBg src={video} />

      {/* Navbar */}
      <nav className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-4 sm:px-10 sm:py-5 md:px-14">
        <a href="#" className="flex items-center gap-2.5" style={{ color: "#191919" }}>
          <Logo className="h-6 w-6" />
          <span className="text-base font-semibold tracking-tight">{brand}</span>
        </a>
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <a key={l} href={hrefFor(l)} className="text-sm transition-colors duration-200" style={{ color: "rgba(25,25,25,0.7)" }} onMouseEnter={(e) => (e.currentTarget.style.color = "#191919")} onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(25,25,25,0.7)")}>
              {l}
            </a>
          ))}
        </div>
        <button className="rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200" style={{ background: "#191919" }}>
          {navCta}
        </button>
      </nav>

      {/* Hero copy */}
      <div className="relative z-10 flex flex-col items-center px-4 pt-24 text-center sm:px-6 sm:pt-26 md:pt-32">
        <h1 className="boom-serif text-4xl font-normal leading-[1.1] tracking-tighter sm:text-5xl md:text-7xl lg:text-8xl">
          {heading1}
          <br />
          {heading2}
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed sm:mt-6 sm:max-w-md md:mt-8 md:text-base" style={{ color: "rgba(25,25,25,0.7)" }}>
          {subtitle}
        </p>
        <button className="mt-6 rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors duration-200 sm:mt-8 sm:px-8 sm:py-3.5 md:mt-10" style={{ background: "#191919" }}>
          {heroCta}
        </button>
      </div>

      {/* Bottom info panel */}
      <div className="relative z-10 mt-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="border border-b-0 border-gray-200 bg-white/90 px-5 pb-0 pt-8 shadow-sm backdrop-blur-sm sm:px-8 sm:pt-12 md:px-12 md:pt-16">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-2 md:gap-16">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(25,25,25,0.5)" }}>{panelLabel}</div>
              <h2 className="boom-serif mt-3 text-2xl font-normal leading-tight tracking-tight sm:text-3xl md:text-4xl">
                {panelHeadingA}
                <br className="hidden sm:block" /> {panelHeadingB}
              </h2>
            </div>
            <div className="flex items-end">
              <p className="text-sm leading-relaxed md:text-[15px]" style={{ color: "rgba(25,25,25,0.7)" }}>{panelBody}</p>
            </div>
          </div>

          <div className="mt-6 h-px w-full bg-gray-200 sm:mt-8 md:mt-10" />

          <div className="grid gap-2 py-6 sm:grid-cols-3 sm:gap-3">
            {rows.map((r, i) => (
              <div
                key={i}
                className="group flex cursor-pointer items-center justify-between px-4 py-3.5 transition-all duration-200 sm:px-6 sm:py-4"
                style={{ background: "#F4F3F3" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#eaeaea")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#F4F3F3")}
              >
                <span>
                  <span style={{ color: "rgba(25,25,25,0.4)" }}>{r.num}</span>
                  <span className="mx-2" style={{ color: "rgba(25,25,25,0.3)" }}>/</span>
                  <span className="font-medium">{r.label}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-gray-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-gray-700" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
