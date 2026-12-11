"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Fades content up once when it scrolls into view (styles: [data-reveal] in globals.css).
 * Server HTML stays visible: only blocks still below the fold are hidden after hydration,
 * so nothing is blank while JS loads, and nothing already seen disappears.
 */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = "hidden";
    const io = new IntersectionObserver(
      (entries) => {
        // A fast scroll can batch "out" and "in" into one callback: any entry in view counts.
        if (!entries.some((e) => e.isIntersecting)) return;
        el.dataset.reveal = "shown";
        io.disconnect();
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // --reveal-delay carries the stagger to nested [data-reveal-clip] photos.
    <div ref={ref} className={className} style={delay ? ({ transitionDelay: `${delay}s`, "--reveal-delay": `${delay}s` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}
