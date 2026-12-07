import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "@/hooks/use-store";

const navLinks = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/#collections" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/contact" },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reservations = useStore((s) => s.reservations);
  const favorites = useStore((s) => s.favorites);
  const bagCount = reservations.length;
  const favoriteCount = favorites.length;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const isCurrent = (href: string) => {
    if (href.startsWith("/#")) return location.pathname === "/" && location.hash === href.slice(1);
    return location.pathname === href;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-5 md:h-16 md:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-[1.35rem] leading-none tracking-[0.04em] text-foreground md:text-[1.55rem]"
        >
          <img src={logo} alt="" className="h-10 w-10 rounded-full object-cover border border-primary" />
          Ree's Closet
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className={`font-body text-[13px] tracking-[0.14em] uppercase transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                isCurrent(link.href) ? "text-primary" : "text-foreground/80 hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            to="/account"
            aria-label="Profile"
            className="inline-flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <User size={18} strokeWidth={1.5} />
          </Link>
          <Link
            to="/favorites"
            aria-label={favoriteCount > 0 ? `Favorites, ${favoriteCount} saved` : "Favorites"}
            className="relative inline-flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Heart size={18} strokeWidth={1.5} className={favoriteCount > 0 ? "fill-primary text-primary" : ""} />
            {favoriteCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 font-body text-[9px] text-background">
                {favoriteCount}
              </span>
            )}
          </Link>
          <Link
            to="/reservations"
            aria-label={bagCount > 0 ? `Reservations, ${bagCount} held` : "Reservations"}
            className="relative inline-flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            {bagCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 font-body text-[9px] text-background">
                {bagCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center text-foreground lg:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-border bg-background lg:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col px-5 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="border-b border-border/70 py-4 font-display text-3xl text-foreground last:border-0"
              >
                {link.label}
              </Link>
            ))}
            <Link to="/account" className="border-b border-border/70 py-4 font-display text-3xl text-foreground last:border-0">
              Profile
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
