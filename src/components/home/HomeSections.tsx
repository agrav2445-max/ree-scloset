import { FormEvent, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Truck, RotateCcw, Ruler, Lock } from "lucide-react";
import { toast } from "sonner";
import ProductDetailModal from "@/components/ProductDetailModal";
import { products, type Product } from "@/data/products";
import { useERPStore } from "@/hooks/use-erp-store";
import { mediaUrls } from "@/lib/media";
import {
  lookChampagne,
  lookNavyStars,
  lookCobalt,
  lookWhiteLace,
  lookIvorySuit,
  lookNightNoir,
  lookBlushSuit,
  lookBlackCoat,
} from "@/assets/looks";

const collections = [
  {
    name: "Evening Gowns",
    line: "Lace, column, and the long hour",
    image: lookChampagne,
    alt: "Champagne lace evening gown, photographed in the boutique.",
  },
  {
    name: "Accessories",
    line: "The finish that makes the look",
    image: lookNavyStars,
    alt: "Navy evening suit with star-embroidered lace, styled among the boutique accessories.",
  },
  {
    name: "New Arrivals",
    line: "Just landed on the floor",
    image: lookCobalt,
    alt: "Cobalt coat dress with puff sleeves, a new arrival.",
  },
];

const occasions = [
  { name: "Weddings", image: lookChampagne, alt: "Champagne lace gown for a wedding." },
  { name: "Galas", image: lookCobalt, alt: "Cobalt coat dress for a gala." },
  { name: "Birthdays", image: lookBlushSuit, alt: "Blush lace suit for a birthday evening." },
  { name: "Cocktail", image: lookNightNoir, alt: "Black evening set for cocktail hour." },
];

const gallery = [
  { src: lookWhiteLace, alt: "White lace column gown." },
  { src: lookIvorySuit, alt: "Ivory lace suit." },
  { src: lookBlackCoat, alt: "Black evening coat." },
  { src: lookNightNoir, alt: "Black evening set with gold buttons." },
];

const notes = [
  {
    quote: "I arrived unsure. I left with a dress that already knew my name.",
    name: "Sabrina S.",
    occasion: "Evening gala",
  },
  {
    quote: "The fitting was unhurried. Fabric, light, and a stylist who actually listened.",
    name: "Mekdes A.",
    occasion: "Bridal guest",
  },
  {
    quote: "From reservation to the atelier in two days. The hold felt kept just for me.",
    name: "Liya T.",
    occasion: "Cocktail",
  },
];

const trust = [
  {
    icon: Truck,
    title: "Delivery",
    copy: "Free shipping on orders over $200, packed from the Addis Ababa atelier.",
  },
  {
    icon: RotateCcw,
    title: "Returns",
    copy: "A 48-hour private hold. If it is not yours in the mirror, the hold simply ends.",
  },
  {
    icon: Ruler,
    title: "Sizing help",
    copy: "Book a fitting at Garad City Center. Hem, drape, and an honest second opinion.",
  },
  {
    icon: Lock,
    title: "Secure checkout",
    copy: "Reservations are confirmed in your name. The balance is settled in boutique.",
  },
];

const FeaturedCollections = () => (
  <section id="collections" className="scroll-mt-20 bg-background px-5 py-20 md:px-10 md:py-28">
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div>
          <p className="font-body text-[11px] uppercase tracking-[0.28em] text-primary">Collections</p>
          <h2 className="mt-3 font-display text-5xl font-normal leading-none text-foreground md:text-6xl">
            Edited for evening
          </h2>
        </div>
        <Link
          to="/shop"
          className="hidden font-body text-[12px] uppercase tracking-[0.18em] text-foreground underline decoration-primary/60 underline-offset-4 hover:text-primary sm:inline"
        >
          Shop all
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {collections.map((item) => (
          <Link
            key={item.name}
            to="/shop"
            className="group relative block aspect-[3/4] overflow-hidden bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <img
              src={item.image}
              alt={item.alt}
              width={682}
              height={1024}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <p className="font-body text-[11px] uppercase tracking-[0.22em] text-background/75">{item.line}</p>
              <h3 className="mt-2 font-display text-4xl text-background md:text-5xl">{item.name}</h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

const BestSellers = () => {
  const erpProducts = useERPStore((s) => s.products);
  const [selected, setSelected] = useState<Product | null>(null);

  const looks = useMemo(() => {
    if (erpProducts.length === 0) return products.slice(0, 4);
    return erpProducts.slice(0, 4).map((product) => {
      const images = mediaUrls(product.images);
      return {
        id: product.id,
        name: product.name,
        price: product.selling_price,
        image: images[0],
        images,
        category: product.category_id,
        description: product.description,
        sizes: product.sizes,
        colors: product.colors,
      } as Product;
    });
  }, [erpProducts]);

  return (
    <section id="bestsellers" className="scroll-mt-20 bg-background px-5 pb-20 md:px-10 md:pb-28" aria-labelledby="bestsellers-heading">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 md:mb-14">
          <p className="font-body text-[11px] uppercase tracking-[0.28em] text-primary">Best sellers</p>
          <h2 id="bestsellers-heading" className="mt-3 font-display text-5xl font-normal leading-none md:text-6xl">
            On the floor now
          </h2>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {looks.map((product) => (
            <li key={product.id}>
              <article className="group">
                <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
                  <img
                    src={product.image}
                    alt={product.name}
                    width={682}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="pt-4">
                  <h3 className="font-display text-2xl leading-tight text-foreground">{product.name}</h3>
                  <p className="mt-1 font-body text-sm text-foreground/80">${Number(product.price).toLocaleString()}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(product)}
                    className="mt-3 font-body text-[12px] uppercase tracking-[0.16em] text-foreground underline decoration-primary/70 underline-offset-4 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    Quick view
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <ProductDetailModal product={selected} isOpen={!!selected} onClose={() => setSelected(null)} />
    </section>
  );
};

const BrandStory = () => (
  <section id="about" className="scroll-mt-20 bg-secondary/70 px-5 py-20 md:px-10 md:py-28">
    <div className="mx-auto grid max-w-[1440px] items-center gap-10 md:grid-cols-12 md:gap-16">
      <div className="md:col-span-5">
        <img
          src={lookWhiteLace}
          alt="White lace column gown, held for a private fitting."
          width={682}
          height={1024}
          loading="lazy"
          decoding="async"
          className="aspect-[3/4] w-full object-cover object-top"
        />
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <p className="font-body text-[11px] uppercase tracking-[0.28em] text-primary">The house</p>
        <h2 className="mt-3 font-display text-5xl font-normal leading-[0.95] md:text-6xl">
          A room, not a rack
        </h2>
        <p className="mt-6 max-w-xl font-body text-[16px] leading-relaxed text-foreground/85">
          Rina’s Closet exists for the evenings that stay with you. From a fitting room in Bole,
          Rina edits gowns, sets, and the accessories that finish them — chosen to be tried on,
          held, and remembered. The floor stays small so the appointment can stay personal:
          one woman, one stylist, one mirror.
        </p>
        <p className="mt-4 max-w-xl font-body text-[16px] leading-relaxed text-foreground/85">
          Reserve a look. Arrive at Garad City Center. If it is yours, you leave wearing it.
        </p>
        <Link
          to="/contact"
          className="mt-8 inline-flex min-h-12 items-center border border-foreground px-7 font-body text-[12px] uppercase tracking-[0.18em] transition-colors duration-500 hover:bg-foreground hover:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Book a fitting
        </Link>
      </div>
    </div>
  </section>
);

const Occasions = () => (
  <section className="bg-background px-5 py-20 md:px-10 md:py-28" aria-labelledby="moments-heading">
    <div className="mx-auto max-w-[1440px]">
      <p className="font-body text-[11px] uppercase tracking-[0.28em] text-primary">Occasions</p>
      <h2 id="moments-heading" className="mt-3 font-display text-5xl font-normal leading-none md:text-6xl">
        Find your moment
      </h2>
      <ul className="mt-10 flex gap-4 overflow-x-auto pb-2 md:mt-14 md:grid md:grid-cols-4 md:overflow-visible">
        {occasions.map((item) => (
          <li key={item.name} className="w-[72%] shrink-0 sm:w-[46%] md:w-auto">
            <Link to="/shop" className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              <div className="aspect-[3/4] overflow-hidden bg-secondary">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={682}
                  height={1024}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-4 font-display text-3xl text-foreground">{item.name}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const TrustStrip = () => (
  <section className="border-y border-border bg-background" aria-label="Shopping with Rina's Closet">
    <ul className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:grid-cols-2 md:px-10 lg:grid-cols-4 lg:gap-10">
      {trust.map((item) => (
        <li key={item.title} className="flex gap-4">
          <item.icon size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 className="font-body text-[13px] uppercase tracking-[0.16em] text-foreground">{item.title}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{item.copy}</p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

const Testimonials = () => (
  <section className="bg-background px-5 py-20 md:px-10 md:py-28" aria-labelledby="notes-heading">
    <div className="mx-auto max-w-[1440px]">
      <p className="font-body text-[11px] uppercase tracking-[0.28em] text-primary">From the fitting room</p>
      <h2 id="notes-heading" className="mt-3 font-display text-5xl font-normal leading-none md:text-6xl">
        Worn, then remembered
      </h2>
      <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
        {notes.map((note) => (
          <li key={note.name}>
            <blockquote>
              <p className="font-display text-2xl italic leading-snug text-foreground md:text-[1.7rem]">
                “{note.quote}”
              </p>
              <footer className="mt-5 font-body text-[13px] tracking-[0.08em] text-muted-foreground">
                {note.name}
                <span aria-hidden="true"> · </span>
                {note.occasion}
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>
      <ul className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {gallery.map((shot) => (
          <li key={shot.alt} className="aspect-[3/4] overflow-hidden bg-secondary">
            <img
              src={shot.src}
              alt={shot.alt}
              width={682}
              height={1024}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const EmailSignup = () => {
  const [email, setEmail] = useState("");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;
    toast.success("You are on the list. We will write when a new evening piece arrives.");
    setEmail("");
  };

  return (
    <section className="bg-foreground px-5 py-20 text-background md:px-10 md:py-24" aria-labelledby="list-heading">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-body text-[11px] uppercase tracking-[0.28em] text-background/70">The list</p>
        <h2 id="list-heading" className="mt-3 font-display text-5xl font-normal leading-none md:text-6xl">
          First look, before the floor
        </h2>
        <p className="mx-auto mt-5 max-w-md font-body text-sm leading-relaxed text-background/75">
          Join for early word of new gowns and accessories, and 10% off your first order. One note, only when it matters.
        </p>
        <form onSubmit={onSubmit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
          <label htmlFor="list-email" className="sr-only">
            Email address
          </label>
          <input
            id="list-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email address"
            className="min-h-12 flex-1 border border-background/30 bg-transparent px-4 font-body text-sm text-background outline-none placeholder:text-background/45 focus-visible:border-background"
          />
          <button
            type="submit"
            className="min-h-12 bg-background px-6 font-body text-[12px] uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Join
          </button>
        </form>
      </div>
    </section>
  );
};

export {
  FeaturedCollections,
  BestSellers,
  BrandStory,
  Occasions,
  TrustStrip,
  Testimonials,
  EmailSignup,
};
