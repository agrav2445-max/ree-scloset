import { Link } from "react-router-dom";
import { lookWhiteLace, lookCobalt, lookNightNoir } from "@/assets/looks";

const looks = [
  { n: "01", name: "The Lace Column", note: "White, then sheer", image: lookWhiteLace },
  { n: "02", name: "Cobalt Coat", note: "For the hour that lasts", image: lookCobalt },
  { n: "03", name: "Night Noir", note: "City lights, gold buttons", image: lookNightNoir },
];

const SignatureLooks = () => (
  <section className="py-24 md:py-32 bg-foreground text-background">
    <div className="container">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div>
          <p className="font-display italic text-2xl text-primary mb-1">signatures of the house</p>
          <h2 className="font-display text-5xl md:text-6xl font-light tracking-[0.08em]">
            THREE LOOKS
          </h2>
        </div>
        <Link
          to="/shop"
          className="font-body text-[11px] tracking-[0.28em] uppercase text-background/50 hover:text-primary transition-colors"
        >
          See the full closet →
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4 md:gap-6">
        {looks.map((look, i) => (
          <Link
            key={look.n}
            to="/shop"
            className="group relative overflow-hidden h-[520px] md:h-[620px]"
          >
            <img
              src={look.image}
              alt={look.name}
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[1.4s] group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/10 to-transparent opacity-90" />
            <div className="absolute top-6 left-6 font-display italic text-3xl text-cream/70">{look.n}</div>
            <div className="absolute bottom-0 left-0 right-0 p-8 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
              <p className="font-body text-[10px] tracking-[0.28em] uppercase text-primary mb-2">{look.note}</p>
              <h3 className="font-display text-4xl text-cream">{look.name}</h3>
              <span className="inline-block mt-4 font-body text-[10px] tracking-[0.25em] uppercase text-cream/60 border-b border-cream/30 pb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                Reserve this mood
              </span>
            </div>
            <div
              className="absolute inset-x-4 top-4 bottom-4 border border-cream/0 group-hover:border-cream/20 transition-colors duration-700 pointer-events-none"
              style={{ transitionDelay: `${i * 40}ms` }}
            />
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default SignatureLooks;
