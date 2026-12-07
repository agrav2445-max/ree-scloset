import { Link } from "react-router-dom";
import { lookNightNoir } from "@/assets/looks";

const HeroSection = () => {
  return (
    <section className="relative min-h-[calc(100svh-3.5rem)] overflow-hidden bg-foreground md:min-h-[calc(100svh-4rem)]">
      <img
        src={lookNightNoir}
        alt="Woman in a black evening set with gold buttons, photographed against city lights."
        width={682}
        height={1024}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-foreground/10" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1440px] flex-col justify-end px-5 pb-12 md:min-h-[calc(100svh-4rem)] md:px-10 md:pb-16">
        <p className="rise font-body text-[11px] uppercase tracking-[0.32em] text-background/80">
          Addis Ababa
        </p>
        <h1 className="rise mt-4 max-w-3xl font-display text-[3.25rem] font-normal leading-[0.92] text-background sm:text-7xl md:text-8xl">
          For the night you will remember
        </h1>
        <p className="rise mt-5 max-w-md font-body text-[15px] leading-relaxed text-background/85 md:text-base">
          Luxury evening wear and accessories for your most memorable moments.
        </p>
        <div className="rise mt-8">
          <Link
            to="/shop"
            className="inline-flex min-h-12 items-center bg-background px-8 font-body text-[12px] uppercase tracking-[0.22em] text-foreground transition-colors duration-500 hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background"
          >
            Shop the Collection
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
