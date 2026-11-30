const phrases = [
  "Evening Wear",
  "Private Fittings",
  "Bridal",
  "Cocktails",
  "Addis Ababa",
  "Hold for 48 Hours",
  "Atelier",
  "By Appointment",
  "Room 402",
  "One woman at a time",
];

const LandingMarquee = () => (
  <div className="bg-foreground text-cream overflow-hidden">
    <div className="flex w-max animate-marquee py-4">
      {[...phrases, ...phrases].map((p, i) => (
        <span key={`${p}-${i}`} className="flex items-center">
          <span className="font-display italic text-2xl md:text-3xl px-5 text-cream/90">{p}</span>
          <span className="text-primary font-display text-lg px-1">✦</span>
        </span>
      ))}
    </div>
  </div>
);

export default LandingMarquee;
