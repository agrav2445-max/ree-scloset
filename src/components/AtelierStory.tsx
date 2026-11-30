import { Link } from "react-router-dom";
import { lookWhiteLace, lookIvorySuit, lookBlushSuit } from "@/assets/looks";

const AtelierStory = () => (
  <section className="relative py-28 md:py-36 overflow-hidden bg-background">
    <p className="pointer-events-none absolute -top-8 left-0 font-display italic text-[22vw] leading-none text-primary/[0.06] select-none whitespace-nowrap">
      atelier
    </p>

    <div className="container relative z-10 grid lg:grid-cols-12 gap-16 items-center">
      <div className="lg:col-span-6 relative h-[520px] md:h-[640px]">
        <div className="absolute left-0 top-8 w-[62%] h-[82%] overflow-hidden">
          <img src={lookWhiteLace} alt="" className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-[1.6s]" />
        </div>
        <div className="absolute right-0 top-0 w-[46%] h-[48%] overflow-hidden border-[12px] border-background shadow-2xl">
          <img src={lookIvorySuit} alt="" className="w-full h-full object-cover object-top" />
        </div>
        <div className="absolute right-6 bottom-0 w-[40%] h-[38%] overflow-hidden">
          <img src={lookBlushSuit} alt="" className="w-full h-full object-cover object-top" />
        </div>
        <div className="absolute left-[12%] bottom-8 bg-primary text-primary-foreground px-6 py-5 shadow-lg">
          <p className="font-display italic text-2xl leading-none">est.</p>
          <p className="font-body text-[10px] tracking-[0.35em] uppercase mt-1.5">Addis Ababa</p>
        </div>
      </div>

      <div className="lg:col-span-6 lg:pl-6">
        <p className="font-display italic text-2xl md:text-3xl text-primary mb-2">the house of</p>
        <h2 className="font-display text-6xl md:text-7xl font-light tracking-[0.08em] mb-6">
          RINA
        </h2>
        <div className="flex items-center gap-4 mb-8">
          <span className="w-16 h-px bg-primary" />
          <span className="font-body text-[10px] tracking-[0.35em] uppercase text-muted-foreground">Photographed in-house</span>
        </div>
        <p className="font-display italic text-xl md:text-2xl text-foreground/80 leading-snug mb-6">
          We do not sell a rack. We keep a room.
        </p>
        <p className="font-body text-muted-foreground leading-relaxed mb-5 max-w-md">
          Every silhouette is chosen to be tried on, held, and remembered.
          The floor stays small so the fitting stays intimate — one woman, one stylist, one mirror.
        </p>
        <p className="font-body text-muted-foreground leading-relaxed mb-10 max-w-md">
          Reserve online. Arrive at Garad City Center. If it is yours, we complete the sale in house.
          If not, the hold simply expires.
        </p>
        <div className="grid grid-cols-3 gap-6 mb-10 max-w-md">
          {[
            { n: "01", t: "Curated" },
            { n: "02", t: "Fitted" },
            { n: "03", t: "Kept" },
          ].map((item) => (
            <div key={item.n} className="border-t border-foreground/15 pt-4">
              <p className="font-display italic text-primary text-xl">{item.n}</p>
              <p className="font-body text-[11px] tracking-[0.22em] uppercase mt-1">{item.t}</p>
            </div>
          ))}
        </div>
        <Link
          to="/contact"
          className="inline-block border border-foreground/25 font-body text-[11px] tracking-[0.28em] uppercase px-10 py-3.5 hover:bg-foreground hover:text-background transition-all duration-500"
        >
          Visit the Atelier
        </Link>
      </div>
    </div>
  </section>
);

export default AtelierStory;
