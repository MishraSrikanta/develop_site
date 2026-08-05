"use client";
import { useEffect, useRef } from "react";
import { Globe, ArrowRight, Instagram, Twitter } from "lucide-react";

interface AsmeHeroProps {
  brand?: string;
  navLinks?: string[];
  heading?: string;
  headingAccent?: string;
  emailPlaceholder?: string;
  subtitle?: string;
  manifesto?: string;
  signup?: string;
  login?: string;
  video?: string;
}

const ASME_CSS =
  ".liquid-glass{background:rgba(255,255,255,0.01);background-blend-mode:luminosity;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:none;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1);position:relative;overflow:hidden}" +
  ".liquid-glass::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.4px;background:linear-gradient(180deg,rgba(255,255,255,0.45) 0%,rgba(255,255,255,0.15) 20%,rgba(255,255,255,0) 40%,rgba(255,255,255,0) 60%,rgba(255,255,255,0.15) 80%,rgba(255,255,255,0.45) 100%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}" +
  ".asme-serif{font-family:'Instrument Serif',serif}";

/** Inject the global .liquid-glass CSS + Instrument Serif font once (shared by all Asme sections). */
export function useAsmeStyle() {
  useEffect(() => {
    if (!document.getElementById("asme-style")) {
      const s = document.createElement("style");
      s.id = "asme-style";
      s.textContent = ASME_CSS;
      document.head.appendChild(s);
    }
    if (!document.getElementById("asme-font")) {
      const l = document.createElement("link");
      l.id = "asme-font";
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
      document.head.appendChild(l);
    }
  }, []);
}

/**
 * "Asme" hero — full-viewport background video that seamlessly crossfades to
 * black on loop, over a frosted-glass navbar, serif headline, email capture
 * pill and social buttons.
 */
export default function AsmeHero({
  brand = "Asme",
  navLinks = ["Features", "Pricing", "About"],
  heading = "Know it",
  headingAccent = "all",
  emailPlaceholder = "Enter your email",
  subtitle = "Stay updated with the latest news and insights. Subscribe to our newsletter today and never miss out on exciting updates.",
  manifesto = "Manifesto",
  signup = "Sign Up",
  login = "Login",
  video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_074625_a81f018a-956b-43fb-9aee-4d1508e30e6a.mp4",
}: AsmeHeroProps) {
  useAsmeStyle();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRaf = useRef<number>(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const fadeTo = (to: number, dur: number) => {
      cancelAnimationFrame(fadeRaf.current);
      const from = Number(v.style.opacity || "0");
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / dur);
        v.style.opacity = String(from + (to - from) * k);
        if (k < 1) fadeRaf.current = requestAnimationFrame(step);
      };
      fadeRaf.current = requestAnimationFrame(step);
    };

    const onCanPlay = () => {
      v.play().catch(() => {});
      fadeTo(1, 500);
    };
    const onTimeUpdate = () => {
      if (v.duration && v.duration - v.currentTime <= 0.55) fadeTo(0, 500);
    };
    const onEnded = () => {
      v.style.opacity = "0";
      window.setTimeout(() => {
        v.currentTime = 0;
        v.play().catch(() => {});
        fadeTo(1, 500);
      }, 100);
    };

    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("timeupdate", onTimeUpdate);
    v.addEventListener("ended", onEnded);
    return () => {
      cancelAnimationFrame(fadeRaf.current);
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("timeupdate", onTimeUpdate);
      v.removeEventListener("ended", onEnded);
    };
  }, [video]);

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={video}
        muted
        autoPlay
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
        style={{ opacity: 0 }}
      />

      {/* Navbar */}
      <div className="relative z-20 px-6 py-6">
        <nav className="liquid-glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-6 py-3">
          <div className="flex items-center">
            <Globe size={24} className="text-white" />
            <span className="ml-2 text-lg font-semibold text-white">{brand}</span>
            <div className="ml-8 hidden items-center gap-8 md:flex">
              {navLinks.map((l) => (
                <button key={l} className="text-sm font-medium text-white/80 transition-colors hover:text-white">
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-sm font-medium text-white">{signup}</button>
            <button className="liquid-glass rounded-full px-6 py-2 text-sm font-medium text-white">{login}</button>
          </div>
        </nav>
      </div>

      {/* Hero content */}
      <div className="relative z-10 flex flex-1 -translate-y-[20%] flex-col items-center justify-center gap-8 px-6 py-12 text-center">
        <h1 className="asme-serif whitespace-nowrap text-7xl tracking-tight text-white md:text-8xl lg:text-9xl">
          {heading} <em className="italic">{headingAccent}</em>.
        </h1>

        <div className="w-full max-w-xl">
          <div className="liquid-glass flex items-center gap-3 rounded-full py-2 pl-6 pr-2">
            <input
              type="email"
              placeholder={emailPlaceholder}
              className="flex-1 bg-transparent text-white placeholder:text-white/40 focus:outline-none"
            />
            <button className="rounded-full bg-white p-3 text-black" aria-label="Subscribe">
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        <p className="max-w-xl px-4 text-sm leading-relaxed text-white">{subtitle}</p>

        <button className="liquid-glass rounded-full px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5">
          {manifesto}
        </button>
      </div>

      {/* Social footer */}
      <div className="relative z-10 flex justify-center gap-4 pb-12">
        {[<Instagram size={20} key="i" />, <Twitter size={20} key="t" />, <Globe size={20} key="g" />].map((icon, i) => (
          <button
            key={i}
            className="liquid-glass rounded-full p-4 text-white/80 transition-all hover:bg-white/5 hover:text-white"
          >
            {icon}
          </button>
        ))}
      </div>
    </section>
  );
}
