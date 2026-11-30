import {
  lookChampagne,
  lookIvorySuit,
  lookCobalt,
  lookNightNoir,
} from "@/assets/looks";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative h-[94vh] min-h-[720px] overflow-hidden film-grain">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat animate-ken-burns origin-center"
        style={{ backgroundImage: `url(${lookChampagne})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/45 to-foreground/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-transparent to-foreground/30" />

      <div className="pointer-events-none absolute inset-6 md:inset-10 border border-cream/15" />
      <div className="pointer-events-none absolute top-6 left-6 md:top-10 md:left-10 w-10 h-10 border-t border-l border-primary/70" />
      <div className="pointer-events-none absolute top-6 right-6 md:top-10 md:right-10 w-10 h-10 border-t border-r border-primary/70" />
      <div className="pointer-events-none absolute bottom-6 left-6 md:bottom-10 md:left-10 w-10 h-10 border-b border-l border-primary/70" />
      <div className="pointer-events-none absolute bottom-6 right-6 md:bottom-10 md:right-10 w-10 h-10 border-b border-r border-primary/70" />

      <p className="hidden xl:block absolute left-8 top-1/2 -translate-y-1/2 font-body text-[9px] tracking-[0.6em] uppercase text-cream/45 [writing-mode:vertical-rl] rotate-180 pointer-events-none z-10">
        Atelier · Addis Ababa · By Appointment
      </p>

      <div className="relative z-10 container h-full flex items-end pb-20 md:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 w-full items-end">
          <div className="lg:col-span-7 max-w-2xl">
            <p
              className="inline-flex items-center gap-3 font-body text-[10px] tracking-[0.4em] uppercase text-cream/70 mb-5 animate-fade-in"
              style={{ animationDelay: "0.1s" }}
            >
              <span className="w-8 h-px bg-primary" />
              Shot in the boutique · Collection 2026
            </p>
            <p
              className="font-display italic text-3xl md:text-5xl text-cream/90 mb-1 animate-fade-in"
              style={{ animationDelay: "0.2s" }}
            >
              She's a
            </p>
            <h1
              className="font-display text-7xl sm:text-8xl md:text-[110px] lg:text-[128px] font-light tracking-[0.1em] text-cream leading-[0.82] mb-6 animate-fade-in-up"
              style={{ animationDelay: "0.35s" }}
            >
              DREAM
            </h1>
            <p
              className="font-body text-cream/75 text-sm md:text-[15px] max-w-md leading-relaxed mb-9 animate-fade-in-up"
              style={{ animationDelay: "0.5s" }}
            >
              Real pieces, real floor — Garad City Center. Reserve a look, step into the closet,
              and leave wearing the woman you already were.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-12 animate-fade-in-up" style={{ animationDelay: "0.65s" }}>
              <Link
                to="/shop"
                className="inline-block bg-primary text-primary-foreground font-body text-[11px] tracking-[0.28em] uppercase px-11 py-4 hover:bg-cream hover:text-foreground transition-all duration-500"
              >
                Enter the Closet
              </Link>
              <Link
                to="/contact"
                className="inline-block border border-cream/40 text-cream font-body text-[11px] tracking-[0.28em] uppercase px-11 py-4 hover:bg-cream/10 transition-all duration-500"
              >
                Book a Fitting
              </Link>
            </div>
            <div
              className="flex flex-wrap gap-10 text-cream/80 animate-fade-in"
              style={{ animationDelay: "0.9s" }}
            >
              {[
                { k: "01", v: "Private fittings" },
                { k: "02", v: "48-hour hold" },
                { k: "03", v: "Bole atelier" },
              ].map((s) => (
                <div key={s.k}>
                  <p className="font-display italic text-xl leading-none text-primary">{s.k}</p>
                  <p className="font-body text-[10px] tracking-[0.28em] uppercase text-cream/55 mt-2">{s.v}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-5 justify-end items-end gap-5 pb-2">
            {[
              { src: lookIvorySuit, label: "Ivory lace", rotate: "-rotate-6", delay: "0s" },
              { src: lookCobalt, label: "Cobalt", rotate: "rotate-3", delay: "0.8s" },
              { src: lookNightNoir, label: "After dark", rotate: "-rotate-2", delay: "1.4s" },
            ].map((look, i) => (
              <div
                key={look.label}
                className={`relative w-36 xl:w-40 bg-cream/10 backdrop-blur-[2px] p-2 border border-cream/20 shadow-2xl ${look.rotate} animate-float`}
                style={{ animationDelay: look.delay, marginBottom: i === 1 ? 48 : i === 2 ? 8 : 24 }}
              >
                <img src={look.src} alt="" className="h-52 xl:h-56 w-full object-cover object-top" />
                <p className="pt-2 pb-1 text-center font-body text-[9px] tracking-[0.28em] uppercase text-cream/80">
                  {look.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
