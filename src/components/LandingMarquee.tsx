const phrases = [
  "Evening Wear",
  "Private Fittings",
  "Bridal",
  "Cocktails",
  "Addis Ababa",
  "Hold for 48 Hours",
  "Atelier",
  "By Appointment",
];

const LandingMarquee = () => (
  <div className="bg-foreground text-cream overflow-hidden border-y border-primary/20">
    <div className="flex w-max animate-marquee py-3">
      {[...phrases, ...phrases].map((p, i) => (
        <span key={`${p}-${i}`} className="flex items-center">
          <span className="font-body text-[11px] tracking-[0.32em] uppercase px-6">{p}</span>
          <span className="text-primary/80 font-display italic text-lg">✦</span>
        </span>
      ))}
    </div>
  </div>
);

export default LandingMarquee;
