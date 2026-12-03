/** Static stand-in for the 3D scene (reduced motion, no WebGL, loading, or a scene error). */
export function HeroFallback() {
  return (
    <div
      data-testid="hero-fallback"
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(60% 60% at 75% 40%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 70%), radial-gradient(40% 50% at 90% 85%, color-mix(in srgb, var(--accent) 25%, transparent), transparent 70%)',
      }}
    />
  );
}
