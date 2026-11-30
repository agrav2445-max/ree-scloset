import {
  lookWhiteLace,
  lookIvorySuit,
  lookNightNoir,
  lookNavyStars,
  lookCobalt,
  lookBlushSuit,
  lookChampagne,
  lookBlackCoat,
  lookCoral,
} from "@/assets/looks";

const frames = [
  { src: lookWhiteLace, cap: "White lace" },
  { src: lookIvorySuit, cap: "Ivory suit" },
  { src: lookBlushSuit, cap: "Blush lace" },
  { src: lookNavyStars, cap: "Navy stars" },
  { src: lookCobalt, cap: "Cobalt" },
  { src: lookCoral, cap: "Coral" },
  { src: lookBlackCoat, cap: "Black coat" },
  { src: lookChampagne, cap: "Champagne" },
  { src: lookNightNoir, cap: "Night noir" },
];

const LookFilmstrip = () => (
  <section className="bg-background py-16 md:py-20 overflow-hidden">
    <div className="container mb-8 flex items-end justify-between">
      <div>
        <p className="font-display italic text-xl text-primary">from the floor</p>
        <h2 className="font-display text-3xl md:text-4xl tracking-[0.08em] font-light">LOOKBOOK STRIP</h2>
      </div>
      <p className="hidden md:block font-body text-[10px] tracking-[0.3em] uppercase text-muted-foreground">Photographed in boutique</p>
    </div>
    <div className="flex gap-3 overflow-x-auto px-4 md:px-8 pb-4 snap-x snap-mandatory">
      {frames.map((f) => (
        <figure key={f.cap} className="snap-start shrink-0 w-44 md:w-56">
          <div className="h-64 md:h-80 overflow-hidden">
            <img src={f.src} alt={f.cap} className="h-full w-full object-cover object-top hover:scale-105 transition-transform duration-700" />
          </div>
          <figcaption className="mt-2 font-body text-[10px] tracking-[0.28em] uppercase text-muted-foreground">
            {f.cap}
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);

export default LookFilmstrip;
