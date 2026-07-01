import { useEffect, useRef } from "react";

/**
 * "Masked cards" mosaic: children marked with `data-mask` share ONE background
 * image, each showing the window of the image at its own position — a seamless
 * mosaic. Scales the image to the container height and offsets each card by its
 * top-left, with a horizontal focal bias. Recomputes on resize.
 */
export default function MosaicGrid({
  image,
  focalX = 0.8,
  className,
  style,
  children,
}: {
  image: string;
  focalX?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let iw = 0, ih = 0, raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const sh = r.height, sw = r.width;
      const renderW = ih ? iw * (sh / ih) : sw;
      const overflow = renderW > sw ? renderW - sw : 0;
      const fx = overflow * focalX;
      el.querySelectorAll<HTMLElement>("[data-mask]").forEach((c) => {
        const cr = c.getBoundingClientRect();
        c.style.backgroundImage = `url("${image}")`;
        c.style.backgroundSize = `auto ${sh}px`;
        c.style.backgroundPosition = `-${cr.left - r.left + fx}px -${cr.top - r.top}px`;
        c.style.backgroundRepeat = "no-repeat";
      });
    };
    const img = new Image();
    img.onload = () => { iw = img.naturalWidth; ih = img.naturalHeight; update(); };
    img.src = image;
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); });
    ro.observe(el);
    update();
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [image, focalX]);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}
