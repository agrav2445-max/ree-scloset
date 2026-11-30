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
  <section className="py-24 md:py-32 bg-secondary/70">
    <div className="container">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div>
          <p className="font-display italic text-2xl text-primary mb-1">how it feels</p>
          <h2 className="font-display text-5xl md:text-7xl font-light tracking-[0.08em]">
            THE RITUAL
          </h2>
        </div>
        <p className="font-body text-sm text-muted-foreground max-w-sm leading-relaxed">
          Four quiet steps from a screen to the mirror. No rush, no crowd — only the piece and you.
        </p>
      </div>

      <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="hidden lg:block absolute top-10 left-[8%] right-[8%] h-px bg-primary/30" />
        {steps.map((s) => (
          <div key={s.n} className="relative bg-background p-8 min-h-[280px] flex flex-col border border-foreground/5 hover:border-primary/40 hover:-translate-y-1 transition-all duration-500">
            <span className="relative z-10 w-10 h-10 rounded-full bg-primary text-primary-foreground font-display italic text-lg flex items-center justify-center">
              {s.n.replace("0", "")}
            </span>
            <h3 className="font-display text-3xl mt-8 mb-3 tracking-wide">{s.title}</h3>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mt-auto">{s.copy}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default FittingRitual;
