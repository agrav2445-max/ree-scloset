import { useState } from "react";
import { toast } from "sonner";
import floralRight from "@/assets/floral-right.png";
import floralLeft from "@/assets/floral-left.png";

const SpecialOffer = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="relative overflow-hidden bg-blush/35 py-28 md:py-36">
      <img
        src={floralLeft}
        alt=""
        aria-hidden="true"
        className="absolute left-0 bottom-0 w-40 md:w-64 opacity-50 -rotate-12 translate-y-6 -translate-x-6 pointer-events-none select-none"
      />
      <img
        src={floralRight}
        alt=""
        aria-hidden="true"
        className="absolute right-0 top-0 w-44 md:w-72 opacity-45 rotate-6 -translate-y-8 translate-x-8 pointer-events-none select-none"
      />
      <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-72 h-40 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 container max-w-3xl text-center">
        <p className="font-display italic text-3xl md:text-4xl text-accent mb-2">
          for the inner circle
        </p>
        <h2 className="font-display text-5xl md:text-7xl font-light text-foreground tracking-[0.1em] mb-6">
          PRIVATE LIST
        </h2>
        <p className="font-body text-muted-foreground text-sm max-w-md mx-auto leading-relaxed mb-10">
          First look at new silhouettes, atelier evenings, and holds that never hit the public floor.
          One note, when it matters — never noise.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email.trim()) return;
            toast.success("You're on the private list.");
            setEmail("");
          }}
          className="flex border border-foreground/20 bg-background/80 backdrop-blur-sm max-w-lg mx-auto shadow-sm"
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
            className="font-body text-[11px] tracking-[0.22em] uppercase px-8 border-l border-foreground/20 hover:bg-foreground hover:text-background transition-colors"
          >
            Join
          </button>
        </form>
        <p className="font-body text-[10px] tracking-[0.18em] uppercase text-muted-foreground mt-4">
          No spam · Unsubscribe anytime
        </p>
      </div>
    </section>
  );
};

export default SpecialOffer;
