/** Same bolt as src/app/icon.svg, cropped to its own bounds. */
const BOLT = "M35 10 17 36h13l-3 18 20-27H34l3-17Z";

/**
 * Wordmark: VOLT ⚡ MASTER in heavy caps, tagline underneath at the same width.
 * The tagline is set a touch narrower and justified, so word gaps absorb font differences between languages.
 */
export function Logo({ tagline, light = false }: { tagline: string; light?: boolean }) {
  return (
    <span role="img" aria-label={`VOLT MASTER — ${tagline}`} translate="no" className="inline-flex flex-col">
      <span className={`flex items-center text-[25px] leading-none font-extrabold tracking-[-0.035em] ${light ? "text-white" : "text-navy"}`}>
        VOLT
        <svg viewBox="17 10 30 44" className={`mx-[0.08em] h-[0.92em] w-auto ${light ? "text-sky" : "text-primary"}`} aria-hidden>
          <path d={BOLT} fill="currentColor" />
        </svg>
        MASTER
      </span>
      <span
        className={`mt-[5px] text-[8.5px] leading-none font-bold tracking-[0.19em] uppercase -mr-[0.19em] [text-align-last:justify] ${light ? "text-white/60" : "text-primary"}`}
      >
        {tagline}
      </span>
    </span>
  );
}
