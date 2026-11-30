import { Link } from "react-router-dom";
import { lookNavyStars, lookIvorySuit, lookChampagne, lookCobalt } from "@/assets/looks";

const categories = [
  { name: "Evening Wear", count: "After dark", image: lookNavyStars, subtitle: "Stars on tulle", span: "md:col-span-2 md:row-span-2 h-[440px] md:h-auto" },
  { name: "Day Suits", count: "Ivory lace", image: lookIvorySuit, subtitle: "Effortless chic", span: "h-[280px] md:h-auto" },
  { name: "Bridal", count: "Your day", image: lookChampagne, subtitle: "Vows, in lace", span: "h-[280px] md:h-auto" },
  { name: "Statement", count: "Cobalt hour", image: lookCobalt, subtitle: "The color that arrives", span: "md:col-span-2 h-[280px]" },
];

const CategoryBanner = () => (
  <section className="py-24 md:py-28 bg-secondary/50">
    <div className="container">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
        <div>
          <p className="font-display italic text-2xl text-primary mb-1">shop by</p>
          <h2 className="font-display text-5xl md:text-7xl font-light text-foreground tracking-[0.08em]">
            MOOD
          </h2>
        </div>
        <p className="font-body text-sm text-muted-foreground max-w-xs leading-relaxed">
          Looks photographed in the boutique — the same floor you will walk.
        </p>
      </div>

      <div className="grid md:grid-cols-4 md:grid-rows-2 gap-3 md:h-[680px]">
        {categories.map((cat, i) => (
          <Link
            key={cat.name}
            to="/shop"
            className={`group relative overflow-hidden animate-fade-in-up ${cat.span}`}
            style={{ animationDelay: `${i * 0.12}s` }}
          >
            <img
              src={cat.image}
              alt={cat.name}
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/25 to-transparent group-hover:from-foreground transition-all duration-700" />
            <div className="absolute bottom-0 left-0 right-0 p-7 md:p-8">
              <p className="font-body text-[10px] tracking-[0.28em] uppercase text-background/55 mb-2">
                {cat.subtitle}
              </p>
              <h3 className="font-display text-3xl md:text-5xl text-background mb-1 group-hover:tracking-wider transition-all duration-500">
                {cat.name}
              </h3>
              <p className="font-body text-[10px] tracking-[0.22em] uppercase text-background/50 mb-4">
                {cat.count}
              </p>
              <span className="inline-flex items-center gap-2 font-body text-[10px] tracking-[0.25em] uppercase text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                Shop this mood <span className="w-8 h-px bg-primary" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CategoryBanner;
