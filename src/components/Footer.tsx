import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-border bg-background">
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 md:grid-cols-12 md:px-10">
      <div className="md:col-span-4">
        <p className="font-display text-4xl text-foreground">Ree's Closet</p>
        <p className="mt-4 max-w-xs font-body text-sm leading-relaxed text-muted-foreground">
          Luxury evening wear and accessories for your most memorable moments.
        </p>
      </div>

      <nav className="md:col-span-2" aria-label="Shop">
        <h2 className="font-body text-[11px] uppercase tracking-[0.22em] text-primary">Shop</h2>
        <ul className="mt-4 space-y-2.5">
          {[
            ["Evening gowns", "/shop"],
            ["Accessories", "/shop"],
            ["New arrivals", "/shop"],
            ["Best sellers", "/#bestsellers"],
          ].map(([label, href]) => (
            <li key={label}>
              <Link to={href} className="font-body text-sm text-foreground/80 hover:text-foreground">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="md:col-span-2" aria-label="Visit">
        <h2 className="font-body text-[11px] uppercase tracking-[0.22em] text-primary">Visit</h2>
        <ul className="mt-4 space-y-2.5">
          <li>
            <Link to="/#about" className="font-body text-sm text-foreground/80 hover:text-foreground">
              About
            </Link>
          </li>
          <li>
            <Link to="/contact" className="font-body text-sm text-foreground/80 hover:text-foreground">
              Contact
            </Link>
          </li>
          <li>
            <Link to="/reservations" className="font-body text-sm text-foreground/80 hover:text-foreground">
              Reservations
            </Link>
          </li>
          <li>
            <Link to="/account" className="font-body text-sm text-foreground/80 hover:text-foreground">
              Account
            </Link>
          </li>
        </ul>
      </nav>

      <div className="md:col-span-4">
        <h2 className="font-body text-[11px] uppercase tracking-[0.22em] text-primary">Atelier</h2>
        <address className="mt-4 space-y-2 font-body text-sm not-italic leading-relaxed text-foreground/80">
          <p>Bole Welo Sefer, Garad City Center, Ground Floor, Addis Ababa</p>
          <p>
            <a href="tel:+251984870000" className="hover:text-foreground">
              +251 98 487 0000
            </a>
          </p>
          <p>
            <a href="mailto:contact@rinascloset.com" className="hover:text-foreground">
              contact@rinascloset.com
            </a>
          </p>
        </address>
        <div className="mt-5 flex gap-5">
          <a
            href="https://wa.me/251984870000"
            className="font-body text-[12px] uppercase tracking-[0.16em] text-foreground underline decoration-primary/50 underline-offset-4"
          >
            WhatsApp
          </a>
          <a
            href="https://www.instagram.com/rinascloset/"
            className="font-body text-[12px] uppercase tracking-[0.16em] text-foreground underline decoration-primary/50 underline-offset-4"
          >
            Instagram
          </a>
        </div>
      </div>
    </div>

    <div className="border-t border-border">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-6 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="font-body text-[12px] text-muted-foreground">© 2026 Ree's Closet, Addis Ababa</p>
        <ul className="flex items-center gap-3" aria-label="Payment methods">
          {["Visa", "Mastercard", "Cash"].map((method) => (
            <li
              key={method}
              className="border border-border px-2.5 py-1 font-body text-[10px] uppercase tracking-[0.14em] text-foreground/70"
            >
              {method}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </footer>
);

export default Footer;
