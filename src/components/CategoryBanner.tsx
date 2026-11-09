import { Link } from "react-router-dom";
import dress2 from "@/assets/dress2.jpg";
import dress5 from "@/assets/dress5.jpg";
import dress7 from "@/assets/dress7.jpg";
import dress8 from "@/assets/dress8.jpg";

const categories = [
  { name: "Evening Wear", count: "After dark", image: dress5, subtitle: "Glamour redefined", span: "md:col-span-2 md:row-span-2 h-[420px] md:h-auto" },
  { name: "Casual", count: "Daylight ease", image: dress2, subtitle: "Effortless chic", span: "h-[280px] md:h-auto" },
  { name: "Bridal", count: "Your day", image: dress7, subtitle: "Vows, in silk", span: "h-[280px] md:h-auto" },
  { name: "Cocktails", count: "Short & sharp", image: dress8, subtitle: "For the hour after six", span: "md:col-span-2 h-[260px]" },
];

const CategoryBanner = () => (
  <section className="py-24 bg-secondary/50">
    <div className="container">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
        <div>
          <p className="font-display italic text-2xl text-primary mb-1">shop by</p>
          <h2 className="font-display text-5xl md:text-6xl font-light text-foreground tracking-[0.06em]">
            MOOD
          </h2>
        </div>
        <p className="font-body text-sm text-muted-foreground max-w-xs">
          Not departments — occasions. Choose how you want to feel when you walk in.
        </p>
      </div>

      <div className="grid md:grid-cols-4 md:grid-rows-2 gap-3 md:h-[640px]">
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
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent group-hover:from-foreground/90 transition-all duration-700" />
            <div className="absolute bottom-0 left-0 right-0 p-7">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-background/60 mb-2">
                {cat.subtitle}
              </p>
              <h3 className="font-display text-3xl md:text-4xl text-background mb-1 group-hover:tracking-wider transition-all duration-500">
                {cat.name}
              </h3>
              <p className="font-body text-[10px] tracking-[0.2em] uppercase text-background/50 mb-3">
                {cat.count}
              </p>
              <span className="inline-block w-8 h-px bg-primary group-hover:w-16 transition-all duration-500" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CategoryBanner;
