// Unsplash serves resized WebP/AVIF from its CDN, so images skip our server entirely.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("https://images.unsplash.com/")) return src;
  return `${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 75}`;
}
