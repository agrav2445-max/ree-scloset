import { FormEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  lookBlackCoat,
  lookBlushSuit,
  lookChampagne,
  lookCobalt,
  lookCoral,
  lookIvorySuit,
  lookNavyStars,
  lookNightNoir,
  lookWhiteLace,
} from "@/assets/looks";
import logo from "@/assets/logo.png";
import { useCloset } from "./useCloset";
import "./closet.css";

/**
 * Shot list — the closet is built; these frames make it photographic.
 * Door: closed walnut wardrobe, brass handles, 2400×1600.
 * Rail gowns: transparent PNG, velvet hanger, soft spotlight, 1600×2400 each.
 * Drawer flats: accessories on aubergine velvet, top-down, 1200×1200.
 * Display gown: full length in a glass case, warm spot, 1800×2400.
 * Shelf cubbies: one shoe or bag, centered, 1000×1300.
 * Mirror: model from behind, gold arch, 1600×2000.
 */

const rail = [
  { name: "Champagne Column", price: "ETB 329", image: lookChampagne, alt: "Champagne lace gown on a velvet hanger." },
  { name: "White Lace", price: "ETB 289", image: lookWhiteLace, alt: "White lace column hanging on the rail." },
  { name: "Night Noir", price: "ETB 349", image: lookNightNoir, alt: "Black evening set with gold buttons." },
  { name: "Cobalt Hour", price: "ETB 399", image: lookCobalt, alt: "Cobalt coat dress on the rail." },
  { name: "Ivory Lace", price: "ETB 199", image: lookIvorySuit, alt: "Ivory lace suit." },
  { name: "Navy Stars", price: "ETB 179", image: lookNavyStars, alt: "Navy suit with star embroidery." },
];

const drawers = [
  {
    id: "accessories",
    label: "Accessories",
    items: [
      { name: "Star cuff", image: lookNavyStars },
      { name: "Gold button", image: lookNightNoir },
      { name: "Blush pin", image: lookBlushSuit },
    ],
  },
  {
    id: "clutches",
    label: "Clutches",
    items: [
      { name: "Evening clutch", image: lookBlackCoat },
      { name: "Ivory minaudière", image: lookIvorySuit },
      { name: "Coral case", image: lookCoral },
    ],
  },
  {
    id: "jewelry",
    label: "Jewelry",
    items: [
      { name: "Champagne drop", image: lookChampagne },
      { name: "Cobalt stud", image: lookCobalt },
      { name: "Night chain", image: lookNightNoir },
    ],
  },
  {
    id: "shoes",
    label: "Shoes",
    items: [
      { name: "Atelier heel", image: lookWhiteLace },
      { name: "Velvet mule", image: lookBlushSuit },
      { name: "City sandal", image: lookNavyStars },
    ],
  },
];

const shelves = [
  { name: "Gold heel", image: lookChampagne },
  { name: "Night bag", image: lookNightNoir },
  { name: "Ivory mule", image: lookIvorySuit },
  { name: "Star clutch", image: lookNavyStars },
  { name: "Blush heel", image: lookBlushSuit },
  { name: "Cobalt bag", image: lookCobalt },
  { name: "Lace slipper", image: lookWhiteLace },
  { name: "Coral pouch", image: lookCoral },
];

const moments = [
  { name: "Wedding guest", note: "Lace, not white", image: lookChampagne, line: "A column of champagne. She will not outshine the bride. She will be remembered." },
  { name: "Gala", note: "The long hour", image: lookCobalt, line: "Cobalt, structured, and in no hurry to sit down." },
  { name: "Birthday", note: "Soft light", image: lookBlushSuit, line: "Blush lace. The room leans in before you speak." },
  { name: "Date night", note: "After dark", image: lookNightNoir, line: "Black, gold buttons, city behind the glass." },
];

const ClosetLanding = () => {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [clothOff, setClothOff] = useState(false);
  const [hideCloth, setHideCloth] = useState(false);
  const [sound, setSound] = useState(false);
  const [drawer, setDrawer] = useState<string | null>(null);
  const [moment, setMoment] = useState(0);
  const [email, setEmail] = useState("");

  useCloset(root);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const openAt = window.setTimeout(() => setClothOff(true), reduced ? 0 : 220);
    const hideAt = window.setTimeout(() => setHideCloth(true), reduced ? 0 : 1400);
    return () => {
      window.clearTimeout(openAt);
      window.clearTimeout(hideAt);
    };
  }, []);

  const play = (freq = 1400) => {
    const Ctx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!audio.current) audio.current = new Ctx();
    const ctx = audio.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  };

  const clink = (freq = 1400) => {
    if (sound) play(freq);
  };

  const nudgeRail = (event: MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const pieces = event.currentTarget.querySelectorAll<HTMLElement>(".hanger");
    pieces.forEach((piece) => {
      const rect = piece.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const push = Math.max(-22, Math.min(22, dx / -8));
      piece.style.setProperty("--push", `${push}px`);
    });
  };

  const openDrawer = (id: string) => {
    setDrawer(id);
    clink(520);
  };

  const toggleDrawer = (id: string) => {
    setDrawer((current) => (current === id ? null : id));
    clink(640);
  };

  const join = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success("The card is on the mirror. We will write when a new piece is hung.");
    setEmail("");
  };

  const chosen = moments[moment];

  return (
    <div className="closet" ref={root}>
      <div className={`cloth ${clothOff ? "is-open" : ""} ${hideCloth ? "is-gone" : ""}`} aria-hidden="true">
        <div className="cloth-mark">
          <img src={logo} alt="" className="logo-mark" />
          Ree's Closet
          <small>Please come in</small>
        </div>
        <i className="cloth-edge" />
      </div>
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <header className="topnav">
        <Link to="/" className="brand">
          <img src={logo} alt="Ree's Closet" className="logo-mark" />
          <span>Ree's Closet</span>
        </Link>
        <nav aria-label="Primary">
          <a href="#rail">The rail</a>
          <a href="#drawers">Drawers</a>
          <a href="#mirror">Mirror</a>
          <Link to="/shop">Shop</Link>
          <Link to="/favorites">Favorites</Link>
          <Link to="/account">Profile</Link>
        </nav>
        <button
          type="button"
          className="sound"
          aria-pressed={sound}
          onClick={() => {
            setSound((on) => {
              if (!on) play(880);
              return !on;
            });
          }}
        >
          Sound {sound ? "on" : "off"}
        </button>
      </header>

      <main id="main">
        <section className="hero" id="rail" aria-label="The rail">
          <h1 className="hero-title">
            Step <em>inside.</em>
          </h1>
          <div className="rail" onMouseMove={nudgeRail}>
            <div className="rail-bar" />
            <div className="hangers">
              {rail.map((piece, index) => (
                <article
                  key={piece.name}
                  className="hanger"
                  style={{ ["--sway" as string]: `${3 + (index % 3) * 0.45}s`, ["--delay" as string]: `${index * -0.4}s` }}
                  data-cursor="View"
                >
                  <div className="hook" />
                  <div className="shoulder" />
                  <Link to="/shop" className="gown" aria-label={piece.name}>
                    <img
                      src={piece.image}
                      alt={piece.alt}
                      width={682}
                      height={1024}
                      loading={index < 3 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "low"}
                      decoding="async"
                    />
                  </Link>
                  <p className="tag">
                    <strong>{piece.name}</strong>
                    <span>{piece.price}</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
          <p className="whisper">Come in. Take your time.</p>
        </section>

        <section className="section" id="drawers" aria-labelledby="drawers-title">
          <p className="kicker">The drawers</p>
          <h2 id="drawers-title">Pull one open.</h2>
          <div className="chest">
            {drawers.map((unit) => (
              <div key={unit.id} className={`drawer ${drawer === unit.id ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="face"
                  aria-expanded={drawer === unit.id}
                  onMouseEnter={() => {
                    if (window.matchMedia("(pointer: fine)").matches) openDrawer(unit.id);
                  }}
                  onClick={() => {
                    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                      setDrawer(unit.id);
                      return;
                    }
                    toggleDrawer(unit.id);
                  }}
                >
                  {unit.label}
                  <i className="pull" />
                </button>
                <div className="inside">
                  {unit.items.map((item) => (
                    <figure className="tray" key={item.name} data-cursor="View">
                      <img src={item.image} alt={item.name} width={682} height={1024} loading="lazy" decoding="async" />
                      <figcaption>{item.name}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="case-title">
          <p className="kicker">The display case</p>
          <h2 id="case-title">Tonight’s gown.</h2>
          <div className="case">
            <div className="case-photo" data-cursor="View">
              <img
                src={lookChampagne}
                alt="Champagne lace gown, lit as if in a glass case."
                width={682}
                height={1024}
                loading="lazy"
                decoding="async"
              />
              <p className="price-tag">
                Champagne Column
                <strong>ETB 329</strong>
              </p>
            </div>
            <div className="callouts">
              <p className="callout">
                <b>Fabric</b>
                <span>Champagne lace, lined so the light stays on the cloth.</span>
              </p>
              <p className="callout">
                <b>Cut</b>
                <span>Close through the hip, then the hem is allowed to pool.</span>
              </p>
              <p className="callout">
                <b>Embroidery</b>
                <span>None added. The lace is already the jewelry.</span>
              </p>
              <Link to="/shop">Take it to the mirror</Link>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="shelves-title">
          <p className="kicker">The shelves</p>
          <h2 id="shelves-title">Shoes, bags, the last touch.</h2>
          <div className="shelves">
            {shelves.map((item) => (
              <Link to="/shop" className="cubby" key={item.name} data-cursor="View">
                <img src={item.image} alt={`${item.name}, in a lit cubby.`} width={682} height={1024} loading="lazy" decoding="async" />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section mirror-wrap" id="mirror" aria-labelledby="mirror-title">
          <div className="mirror">
            <img className="mirror-bg" src={lookWhiteLace} alt="" width={682} height={1024} loading="lazy" />
            <div className="mirror-shine" aria-hidden="true" />
            <h2 id="mirror-title" className="mirror-copy">
              Ree keeps a room, not a rack. Stay until the dress feels as if it had been waiting for you.
            </h2>
            <blockquote className="note a">
              I arrived unsure. I left in a dress that already knew my name.
              <cite>Sabrina · Gala</cite>
            </blockquote>
            <blockquote className="note b">
              She listened before she pinned a single thing.
              <cite>Mekdes · Wedding</cite>
            </blockquote>
            <blockquote className="note c">
              Two days from the note to this mirror.
              <cite>Liya · Date night</cite>
            </blockquote>
          </div>
        </section>

        <section className="section" aria-labelledby="moment-title">
          <p className="kicker">Choose your moment</p>
          <h2 id="moment-title">A tag for the evening.</h2>
          <div className="tags" role="tablist" aria-label="Occasions">
            {moments.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={index === moment}
                className={`garment-tag ${index === moment ? "is-on" : ""}`}
                onClick={() => {
                  setMoment(index);
                  clink(700);
                }}
              >
                {item.name}
                <small>{item.note}</small>
              </button>
            ))}
          </div>
          <div className="pulled" role="tabpanel">
            <img src={chosen.image} alt="" width={682} height={1024} />
            <div>
              <p>{chosen.name}</p>
              <span>{chosen.line}</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="doorway">
        <img src={logo} alt="" className="logo-mark doorway-logo" />
        <h2>Ree's Closet</h2>
        <nav className="door-links" aria-label="Footer">
          <Link to="/shop">Shop</Link>
          <Link to="/favorites">Favorites</Link>
          <Link to="/account">Profile</Link>
          <Link to="/contact">The atelier</Link>
          <Link to="/reservations">Reservations</Link>
          <a href="tel:+251984870000">+251 98 487 0000</a>
        </nav>
        <div className="gift">
          <p>Leave a card. I’ll write when something new is hung.</p>
          <form onSubmit={join}>
            <label className="sr-only" htmlFor="closet-email">
              Email
            </label>
            <input
              id="closet-email"
              type="email"
              required
              autoComplete="email"
              placeholder="Your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit">Keep me</button>
          </form>
        </div>
        <p className="fine">Garad City Center, Bole, Addis Ababa. A 48-hour hold. © 2026 Ree's Closet</p>
      </footer>
    </div>
  );
};

export default ClosetLanding;
