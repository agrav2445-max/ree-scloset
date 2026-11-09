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
  <section className="py-24 bg-background">
    <div className="container">
      <div className="text-center mb-16">
        <p className="font-display italic text-2xl text-primary mb-1">whispered in</p>
        <h2 className="font-display text-5xl md:text-6xl font-light tracking-[0.06em]">
          THE FITTING ROOM
        </h2>
        <div className="w-16 h-px bg-primary mx-auto mt-6" />
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {notes.map((n) => (
          <blockquote key={n.name} className="border border-border bg-card/60 p-8 flex flex-col">
            <span className="font-display text-5xl text-primary/40 leading-none">“</span>
            <p className="font-display italic text-xl leading-snug text-foreground/90 mt-2 mb-8">
              {n.quote}
            </p>
            <footer className="mt-auto">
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
