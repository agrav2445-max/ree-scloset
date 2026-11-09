const steps = [
  {
    n: "01",
    title: "Reserve",
    copy: "Choose a silhouette online. We hold it privately so it is waiting when you arrive.",
  },
  {
    n: "02",
    title: "Arrive",
    copy: "Present your fitting ticket at Central Boutique, Room 402. A stylist greets you by name.",
  },
  {
    n: "03",
    title: "Fit",
    copy: "Lights, mirrors, honest counsel. Hem, drape, and color until it feels inevitable.",
  },
  {
    n: "04",
    title: "Keep",
    copy: "Settle the balance in boutique. Walk out wearing the evening you came for.",
  },
];

const FittingRitual = () => (
  <section className="py-24 bg-secondary/60">
    <div className="container">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div>
          <p className="font-display italic text-2xl text-primary mb-1">how it feels</p>
          <h2 className="font-display text-5xl md:text-6xl font-light tracking-[0.06em]">
            THE RITUAL
          </h2>
        </div>
        <p className="font-body text-sm text-muted-foreground max-w-sm leading-relaxed">
          Four quiet steps from a screen to the mirror. No rush, no crowd — only the piece and you.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-foreground/10 border border-foreground/10">
        {steps.map((s) => (
          <div key={s.n} className="bg-background p-8 min-h-[260px] flex flex-col">
            <span className="font-display italic text-4xl text-primary/70">{s.n}</span>
            <h3 className="font-display text-3xl mt-6 mb-3 tracking-wide">{s.title}</h3>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mt-auto">{s.copy}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default FittingRitual;
