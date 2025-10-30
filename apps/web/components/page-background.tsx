export function PageBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--color-primary)/0.25),transparent_55%)]" />
      <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]" />
      <div className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/3 translate-y-1/3 rounded-full bg-accent/10 blur-[160px]" />
      <div className="absolute inset-x-0 top-12 mx-auto h-[480px] max-w-5xl rounded-3xl border border-white/10 bg-glass shadow-glow" />
    </div>
  );
}
