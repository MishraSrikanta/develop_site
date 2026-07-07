import { useEffect } from "react";

const FONTS = [
  "Inter:wght@400;500;600;700;800;900",
  "Inter+Tight:wght@400;500;600;700;800",
  "Sora:wght@400;600;700;800",
  "Poppins:wght@400;500;600;700",
  "Space+Grotesk:wght@400;500;600;700",
  "Manrope:wght@400;600;700;800",
  "Playfair+Display:wght@400;600;700;800",
  "DM+Sans:wght@400;500;700",
  "Outfit:wght@400;500;600;700",
  "Bricolage+Grotesque:wght@400;600;700;800",
  "Instrument+Serif:ital@0;1",
  "Anton",
  "Urbanist:wght@400;500;600;700;800",
  "Syncopate:wght@400;700",
];

/** Loads all selectable Google Fonts once so the editor + previews render them live. */
export default function FontLoader() {
  useEffect(() => {
    const id = "create-site-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${FONTS.map((f) => `family=${f}`).join("&")}&display=swap`;
    document.head.appendChild(link);
  }, []);
  return null;
}
