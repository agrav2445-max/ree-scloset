import { Link } from "react-router-dom";
import dress5 from "@/assets/dress5.jpg";
import { MapPin, Clock, Phone } from "lucide-react";

const BoutiqueVisit = () => (
  <section className="bg-foreground text-background">
    <div className="grid lg:grid-cols-2">
      <div className="relative min-h-[420px]">
        <img src={dress5} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/40 to-foreground/10" />
        <p className="absolute bottom-8 left-8 font-display italic text-3xl text-cream">
          Room 402
        </p>
      </div>
      <div className="px-8 md:px-16 py-16 md:py-20 flex flex-col justify-center">
        <p className="font-display italic text-2xl text-primary mb-1">come closer</p>
        <h2 className="font-display text-5xl font-light tracking-[0.06em] mb-6">
          THE BOUTIQUE
        </h2>
        <p className="font-body text-background/55 leading-relaxed max-w-md mb-10">
          Pieces live on the floor until they find their person. Walk in with a ticket,
          or simply for a consultation. We dress one woman at a time.
        </p>
        <ul className="space-y-5 mb-10">
          <li className="flex gap-3">
            <MapPin size={16} className="text-primary mt-1 shrink-0" />
            <span className="font-body text-sm text-background/70">
              Bole Welo Sefer, Garad City Center, Ground Floor, Addis Ababa
            </span>
          </li>
          <li className="flex gap-3">
            <Clock size={16} className="text-primary mt-1 shrink-0" />
            <span className="font-body text-sm text-background/70">
              Tue–Sat 10:00–19:00 · Sunday by appointment
            </span>
          </li>
          <li className="flex gap-3">
            <Phone size={16} className="text-primary mt-1 shrink-0" />
            <span className="font-body text-sm text-background/70">+251 98 487 0000</span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/contact"
            className="inline-block bg-primary text-primary-foreground font-body text-[11px] tracking-[0.25em] uppercase px-8 py-3.5 hover:bg-primary/90 transition-all"
          >
            Plan Your Visit
          </Link>
          <Link
            to="/reservations"
            className="inline-block border border-background/25 text-background font-body text-[11px] tracking-[0.25em] uppercase px-8 py-3.5 hover:border-primary hover:text-primary transition-all"
          >
            My Tickets
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default BoutiqueVisit;
