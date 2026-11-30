const notes = [
  {
    quote: "I arrived unsure. I left with a dress that already knew my name.",
    name: "Sabrina S.",
    occasion: "Evening gala",
  },
  {
    quote: "The fitting was unhurried — fabric, light, and a stylist who actually listened.",
    name: "Mekdes A.",
    occasion: "Bridal guest",
  },
  {
    quote: "Reservation to atelier in two days. The hold felt like a secret kept just for me.",
    name: "Liya T.",
    occasion: "Cocktail",
  },
];

const ClientNotes = () => (
  <section className="py-24 md:py-32 bg-background overflow-hidden">
    <div className="container">
      <div className="text-center mb-16">
        <p className="font-display italic text-2xl text-primary mb-1">whispered in</p>
        <h2 className="font-display text-5xl md:text-7xl font-light tracking-[0.08em]">
          THE FITTING ROOM
        </h2>
        <div className="w-16 h-px bg-primary mx-auto mt-6" />
      </div>
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        {notes.map((n, i) => (
          <blockquote
            key={n.name}
            className={`border border-border bg-card p-8 md:p-10 flex flex-col shadow-sm ${
              i === 1 ? "md:-translate-y-4" : i === 2 ? "md:translate-y-3" : ""
            }`}
          >
            <span className="font-display text-7xl text-primary/30 leading-none">“</span>
            <p className="font-display italic text-xl md:text-2xl leading-snug text-foreground/90 -mt-4 mb-10">
              {n.quote}
            </p>
            <footer className="mt-auto pt-4 border-t border-border">
              <p className="font-body text-[11px] tracking-[0.22em] uppercase">{n.name}</p>
              <p className="font-body text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-1">
                {n.occasion}
              </p>
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  </section>
);

export default ClientNotes;
