import { Link } from "react-router-dom";
import { lookCoral } from "@/assets/looks";
import { MapPin, Clock, Phone } from "lucide-react";

const hours = [
  { d: "Tue – Fri", h: "10:00 – 19:00" },
  { d: "Saturday", h: "11:00 – 18:00" },
  { d: "Sunday", h: "By appointment" },
  { d: "Monday", h: "Closed" },
];

const BoutiqueVisit = () => (
  <section className="bg-foreground text-background">
    <div className="grid lg:grid-cols-2">
      <div className="relative min-h-[480px] lg:min-h-[640px]">
        <img src={lookCoral} alt="" className="absolute inset-0 w-full h-full object-cover object-top opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/20 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-primary mb-2">Central Boutique</p>
          <p className="font-display italic text-5xl text-cream">Room 402</p>
        </div>
      </div>
      <div className="px-8 md:px-16 py-16 md:py-24 flex flex-col justify-center">
        <p className="font-display italic text-2xl text-primary mb-1">come closer</p>
        <h2 className="font-display text-5xl md:text-6xl font-light tracking-[0.08em] mb-6">
          THE BOUTIQUE
        </h2>
        <p className="font-body text-background/55 leading-relaxed max-w-md mb-10">
          Pieces live on the floor until they find their person. Walk in with a ticket,
          or simply for a consultation. We dress one woman at a time.
        </p>
        <ul className="space-y-4 mb-8">
          <li className="flex gap-3">
            <MapPin size={16} className="text-primary mt-1 shrink-0" />
            <span className="font-body text-sm text-background/70">
              Bole Welo Sefer, Garad City Center, Ground Floor, Addis Ababa
            </span>
          </li>
          <li className="flex gap-3">
            <Phone size={16} className="text-primary mt-1 shrink-0" />
            <span className="font-body text-sm text-background/70">+251 98 487 0000</span>
          </li>
        </ul>
        <div className="border border-background/10 divide-y divide-background/10 mb-10 max-w-sm">
          {hours.map((row) => (
            <div key={row.d} className="flex justify-between px-4 py-3 font-body text-xs tracking-widest uppercase">
              <span className="text-background/45 flex items-center gap-2">
                <Clock size={11} className="text-primary" /> {row.d}
              </span>
              <span className="text-background/80">{row.h}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/contact"
            className="inline-block bg-primary text-primary-foreground font-body text-[11px] tracking-[0.25em] uppercase px-8 py-3.5 hover:bg-cream hover:text-foreground transition-all"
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
