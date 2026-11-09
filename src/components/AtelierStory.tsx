import { Link } from "react-router-dom";
import dress1 from "@/assets/dress1.jpg";
import dress4 from "@/assets/dress4.jpg";
import dress7 from "@/assets/dress7.jpg";

const AtelierStory = () => (
  <section className="relative py-24 md:py-32 overflow-hidden bg-background">
    <p className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 font-display italic text-[18vw] leading-none text-primary/[0.07] select-none whitespace-nowrap">
      atelier
    </p>

    <div className="container relative z-10 grid lg:grid-cols-2 gap-16 items-center">
      <div className="relative h-[480px] md:h-[560px]">
        <div className="absolute left-0 top-10 w-[58%] h-[78%] overflow-hidden">
          <img src={dress7} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute right-0 top-0 w-[48%] h-[52%] overflow-hidden border-[10px] border-background shadow-xl">
          <img src={dress1} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute right-8 bottom-0 w-[42%] h-[40%] overflow-hidden">
          <img src={dress4} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[18%] bottom-10 bg-primary text-primary-foreground px-5 py-4">
          <p className="font-display italic text-xl leading-none">est.</p>
          <p className="font-body text-[10px] tracking-[0.3em] uppercase mt-1">Addis Ababa</p>
        </div>
      </div>

      <div>
        <p className="font-display italic text-2xl text-primary mb-1">the house of</p>
        <h2 className="font-display text-5xl md:text-6xl font-light tracking-[0.06em] mb-6">
          RINA
        </h2>
        <div className="w-16 h-px bg-primary mb-8" />
        <p className="font-body text-muted-foreground leading-relaxed mb-5">
          Rina&apos;s Closet is a private boutique — not a warehouse of racks.
          Every silhouette is chosen to be tried on, held, and remembered.
          We keep a small floor so the fitting stays intimate.
        </p>
        <p className="font-body text-muted-foreground leading-relaxed mb-10">
          Reserve a piece online, then come to Garad City Center. A stylist walks
          you through fabric, fall, and finish. If it&apos;s yours, we complete the sale
          in house. If not, the hold simply expires.
        </p>
        <div className="grid grid-cols-3 gap-6 mb-10">
          {[
            { n: "01", t: "Curated" },
            { n: "02", t: "Fitted" },
            { n: "03", t: "Kept" },
          ].map((item) => (
            <div key={item.n} className="border-t border-foreground/15 pt-3">
              <p className="font-display italic text-primary text-lg">{item.n}</p>
              <p className="font-body text-[11px] tracking-[0.22em] uppercase mt-1">{item.t}</p>
            </div>
          ))}
        </div>
        <Link
          to="/contact"
          className="inline-block border border-foreground/25 font-body text-[11px] tracking-[0.25em] uppercase px-10 py-3.5 hover:bg-foreground hover:text-background transition-all duration-500"
        >
          Visit the Atelier
        </Link>
      </div>
    </div>
  </section>
);

export default AtelierStory;
