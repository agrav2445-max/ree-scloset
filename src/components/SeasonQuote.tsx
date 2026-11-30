const SeasonQuote = () => (
  <section className="relative overflow-hidden bg-blush/40 py-20 md:py-28">
    <p className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display italic text-[22vw] leading-none text-primary/[0.08] select-none">
      rina
    </p>
    <div className="container relative z-10 text-center max-w-3xl">
      <p className="font-body text-[10px] tracking-[0.45em] uppercase text-warm-brown/60 mb-6">The season, in one sentence</p>
      <blockquote className="font-display italic text-3xl md:text-5xl leading-tight text-foreground">
        “Not more dresses. One that remembers you.”
      </blockquote>
      <div className="w-12 h-px bg-primary mx-auto mt-8" />
    </div>
  </section>
);

export default SeasonQuote;
