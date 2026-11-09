import { useState } from "react";
import { toast } from "sonner";
import floralRight from "@/assets/floral-right.png";
import floralLeft from "@/assets/floral-left.png";

const SpecialOffer = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="relative overflow-hidden bg-blush/30 py-24 md:py-32">
      <img
        src={floralLeft}
        alt=""
        aria-hidden="true"
        className="absolute left-0 bottom-0 w-32 md:w-48 opacity-60 -rotate-12 translate-y-4 -translate-x-4 pointer-events-none select-none"
      />
      <img
        src={floralRight}
        alt=""
        aria-hidden="true"
        className="absolute right-0 top-0 w-40 md:w-56 opacity-50 rotate-6 -translate-y-6 translate-x-6 pointer-events-none select-none"
      />
      <div className="absolute left-8 top-1/2 -translate-y-1/2 w-40 h-20 bg-primary/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute right-12 bottom-8 w-28 h-28 bg-blush/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 container grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-display italic text-3xl md:text-4xl text-accent mb-1">
            for the inner circle
          </p>
          <h2 className="font-display text-5xl md:text-7xl font-light text-foreground tracking-[0.08em] mb-6">
            PRIVATE LIST
          </h2>
          <p className="font-body text-muted-foreground text-sm max-w-md leading-relaxed">
            First look at new silhouettes, atelier evenings, and holds that never hit the public floor.
            One note, when it matters — never noise.
          </p>
        </div>
        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.trim()) return;
              toast.success("You're on the private list.");
              setEmail("");
            }}
            className="flex border border-foreground/30 bg-background/70 backdrop-blur-sm max-w-md"
          >
            <input
              type="email"
              required
              placeholder="Your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-transparent font-body text-sm py-4 px-5 outline-none text-foreground placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="font-body text-[11px] tracking-[0.22em] uppercase px-6 border-l border-foreground/30 hover:bg-foreground hover:text-background transition-colors"
            >
              Join
            </button>
          </form>
          <p className="font-body text-[10px] tracking-[0.18em] uppercase text-muted-foreground mt-4">
            No spam · Unsubscribe anytime
          </p>
        </div>
      </div>
    </section>
  );
};

export default SpecialOffer;
