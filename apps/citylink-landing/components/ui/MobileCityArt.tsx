/** Lightweight CSS skyline — avoids Three.js on phones. */
export default function MobileCityArt() {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-gradient-to-b from-surface-elevated to-background"
      aria-hidden
    >
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute -top-8 start-1/4 h-32 w-32 rounded-full bg-brand-400/15 blur-3xl" />
      <div className="absolute bottom-0 end-0 h-24 w-24 rounded-full bg-mint/10 blur-2xl" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-1.5 px-6 pb-4 pt-8">
        {[28, 44, 34, 56, 40, 48, 32, 52, 36].map((h, i) => (
          <div
            key={i}
            className="w-5 rounded-t-sm bg-gradient-to-t from-brand-700/80 to-brand-400/40 sm:w-6"
            style={{ height: `${h}%`, minHeight: `${h}px` }}
          />
        ))}
      </div>
      <div className="absolute bottom-[38%] start-[22%] h-2 w-2 animate-sensor-pulse rounded-full bg-accent" />
      <div className="absolute bottom-[48%] start-[55%] h-2 w-2 animate-sensor-pulse rounded-full bg-mint" />
      <div className="absolute bottom-[42%] end-[28%] h-2 w-2 animate-sensor-pulse rounded-full bg-system-fleet" />
    </div>
  );
}
