import heroBg from "@/assets/hero-bg.jpg";
import dress3 from "@/assets/dress3.jpg";
import dress6 from "@/assets/dress6.jpg";
import dress8 from "@/assets/dress8.jpg";
import { Link } from "react-router-dom";

const HeroSection = () => {
  return (
    <section className="relative h-[92vh] min-h-[680px] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/35 to-foreground/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-foreground/20" />

      <p className="hidden xl:block absolute left-3 top-1/2 -translate-y-1/2 font-body text-[9px] tracking-[0.55em] uppercase text-cream/40 [writing-mode:vertical-rl] rotate-180 pointer-events-none">
        Atelier · Addis Ababa · By Appointment
      </p>

      <div className="relative z-10 container h-full flex items-end pb-16 md:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 w-full items-end">
          <div className="lg:col-span-7 max-w-2xl">
            <p
              className="font-display italic text-2xl md:text-4xl text-cream/85 mb-1 animate-fade-in"
              style={{ animationDelay: "0.15s" }}
            >
              She's a
            </p>
            <h1
              className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-[96px] font-light tracking-[0.08em] text-cream leading-[0.88] mb-5 animate-fade-in-up"
              style={{ animationDelay: "0.3s" }}
            >
              DREAM
            </h1>
            <p
              className="font-body text-cream/75 text-sm md:text-base max-w-md leading-relaxed mb-8 animate-fade-in-up"
              style={{ animationDelay: "0.45s" }}
            >
              Private fittings, couture silhouettes, and pieces held just for you.
              Reserve a look, visit the boutique, leave as the woman you imagined.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-10 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
              <Link
                to="/shop"
                className="inline-block bg-primary text-primary-foreground font-body text-[11px] tracking-[0.25em] uppercase px-10 py-4 hover:bg-primary/90 transition-all duration-500"
              >
                Explore Collection
              </Link>
              <Link
                to="/contact"
                className="inline-block border border-cream/40 text-cream font-body text-[11px] tracking-[0.25em] uppercase px-10 py-4 hover:bg-cream/10 transition-all duration-500"
              >
                Book a Fitting
              </Link>
            </div>
            <div
              className="flex flex-wrap gap-8 md:gap-12 text-cream/80 animate-fade-in"
              style={{ animationDelay: "0.85s" }}
            >
              {[
                { k: "Private", v: "Fittings" },
                { k: "Bole", v: "Atelier" },
                { k: "Hold", v: "48 Hours" },
              ].map((s) => (
                <div key={s.k}>
                  <p className="font-display text-2xl italic leading-none text-cream">{s.k}</p>
                  <p className="font-body text-[10px] tracking-[0.28em] uppercase text-cream/50 mt-1">{s.v}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-5 justify-end gap-4 pb-4 animate-fade-in" style={{ animationDelay: "0.7s" }}>
            {[
              { src: dress6, label: "Evening" },
              { src: dress3, label: "Cocktails" },
              { src: dress8, label: "Atelier" },
            ].map((look, i) => (
              <div
                key={look.label}
                className={`relative w-36 overflow-hidden border border-cream/20 shadow-2xl ${i === 1 ? "-translate-y-8" : i === 2 ? "translate-y-4" : ""}`}
              >
                <img src={look.src} alt="" className="h-52 w-full object-cover" />
                <p className="absolute bottom-2 left-2 right-2 font-body text-[9px] tracking-[0.25em] uppercase text-cream">
                  {look.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-in" style={{ animationDelay: "1.2s" }}>
        <span className="font-body text-[9px] tracking-[0.3em] uppercase text-cream/40">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-cream/40 to-transparent" />
      </div>
    </section>
  );
};

export default HeroSection;
