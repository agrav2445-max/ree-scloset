import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { toast } from "sonner";
import { products } from "@/data/products";
import { formatETB } from "@/lib/money";
import logo from "@/assets/logo.png";
import bagFloral from "@/assets/accessories/bag-black.jpg";
import heelEmerald from "@/assets/accessories/heel-black.jpg";
import heelScarlet from "@/assets/accessories/heel-nude.jpg";
import {
  lookBlackCoat,
  lookBlushSuit,
  lookChampagne,
  lookCoral,
  lookIvorySuit,
  lookNavyStars,
  lookNightNoir,
} from "@/assets/looks";
import "./maison.css";

const accessories = [
  {
    name: "Emerald strap heel",
    price: 240,
    image: heelEmerald,
    alt: "Emerald satin ankle-strap heels.",
    slot: "emerald",
  },
  {
    name: "Scarlet patent pump",
    price: 260,
    image: heelScarlet,
    alt: "Red patent pointed pumps beside a black bag.",
    slot: "scarlet",
  },
  {
    name: "Floral chain bag",
    price: 220,
    image: bagFloral,
    alt: "White evening bag with a silver chain.",
    slot: "floral",
  },
];

const rooms = [
  { image: lookChampagne, label: "Evening", note: "Lace and columns" },
  { image: lookIvorySuit, label: "Tailoring", note: "Suits for the day that turns" },
  { image: lookNavyStars, label: "After hours", note: "Navy, with a little light" },
];

const MaisonLanding = () => {
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  const join = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success("You are on the list. We will write when the next edit arrives.");
    setEmail("");
  };

  return (
    <div className="maison">
      <header className={`bar ${solid || menu ? "is-solid" : ""}`}>
        <p className="announce">A 48-hour hold on evening wear</p>
        <div className="bar-row">
          <button type="button" className="icon menu-btn" aria-expanded={menu} aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((open) => !open)}>
            {menu ? <X size={18} strokeWidth={1.25} /> : <Menu size={18} strokeWidth={1.25} />}
          </button>
          <nav className="desk" aria-label="Primary">
            <Link to="/shop">New</Link>
            <a href="#edit">Evening</a>
            <Link to="/contact">Atelier</Link>
          </nav>
          <Link to="/" className="wordmark">
            <img src={logo} alt="" />
            Ree's Closet
          </Link>
          <div className="icons">
            <Link to="/shop" aria-label="Search the collection" className="icon search-link">
              <span className="search-mark" />
            </Link>
            <Link to="/favorites" aria-label="Favorites" className="icon">
              <Heart size={18} strokeWidth={1.25} />
            </Link>
            <Link to="/account" aria-label="Profile" className="icon">
              <User size={18} strokeWidth={1.25} />
            </Link>
            <Link to="/reservations" aria-label="Reservations" className="icon">
              <ShoppingBag size={18} strokeWidth={1.25} />
            </Link>
          </div>
        </div>
      </header>

      {menu && (
        <nav className="drawer" aria-label="Menu">
          <Link to="/shop" onClick={() => setMenu(false)}>Shop</Link>
          <a href="#edit" onClick={() => setMenu(false)}>The edit</a>
          <a href="#arrivals" onClick={() => setMenu(false)}>New arrivals</a>
          <Link to="/favorites" onClick={() => setMenu(false)}>Favorites</Link>
          <Link to="/account" onClick={() => setMenu(false)}>Profile</Link>
          <Link to="/contact" onClick={() => setMenu(false)}>Atelier</Link>
          <Link to="/reservations" onClick={() => setMenu(false)}>Reservations</Link>
        </nav>
      )}

      <main id="main">
        <section className="hero">
          <img src={lookBlackCoat} alt="Black coat dress, photographed in the boutique." />
          <div className="hero-copy">
            <p>The evening edit</p>
            <Link to="/shop">Shop now</Link>
          </div>
        </section>

        <section className="names" aria-label="Named looks">
          {products.slice(0, 6).map((piece) => (
            <Link to="/shop" key={piece.id}>
              <img src={piece.image} alt={piece.name} />
              <span>{piece.name.split(" ")[0]}</span>
            </Link>
          ))}
        </section>

        <section className="stories" id="edit" aria-label="Stories">
          <Link to="/shop" className="story">
            <img src={lookCoral} alt="Coral coat dress worn in the boutique." />
            <div>
              <h2>Color, worn out loud</h2>
              <p>The coral coat, for a room that needs a decision.</p>
              <span>Shop now</span>
            </div>
          </Link>
          <Link to="/shop" className="story">
            <img src={lookNightNoir} alt="Black evening set with gold buttons." />
            <div>
              <h2>After dark</h2>
              <p>Black, gold buttons, and nowhere to be early.</p>
              <span>Shop now</span>
            </div>
          </Link>
        </section>

        <section className="salon" aria-labelledby="goods-title">
          <div className="salon-head">
            <p>The finishing</p>
            <h2 id="goods-title">Heels and bags</h2>
            <p>Satin for the ankle, patent for the room, and a chain you hear before you see.</p>
            <Link to="/shop">Shop the finishing</Link>
          </div>
          <div className="stage">
            {accessories.map((piece) => (
              <Link to="/shop" key={piece.name} className={`piece ${piece.slot}`}>
                <img src={piece.image} alt={piece.alt} />
                <span className="meta">
                  <strong>{piece.name}</strong>
                  <em>{formatETB(piece.price)}</em>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rooms" aria-label="Edits">
          {rooms.map((room) => (
            <Link to="/shop" key={room.label} className="room">
              <img src={room.image} alt="" />
              <span>
                <strong>{room.label}</strong>
                {room.note}
              </span>
            </Link>
          ))}
        </section>

        <section className="fitting">
          <p>The piece can wait forty-eight hours. You should not have to.</p>
          <Link to="/reservations">Reserve a fitting</Link>
        </section>

        <section className="arrivals" id="arrivals" aria-labelledby="arrivals-title">
          <div className="arrivals-head">
            <h2 id="arrivals-title">New arrivals</h2>
            <Link to="/shop">Shop all</Link>
          </div>
          <ul>
            {products.map((piece) => (
              <li key={piece.id}>
                <Link to="/shop">
                  <img src={piece.image} alt={piece.name} />
                  <span className="meta">
                    <strong>{piece.name}</strong>
                    <em>{formatETB(piece.price)}</em>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="inside">
          <img src={lookBlushSuit} alt="Blush lace suit in the boutique." />
          <div>
            <p className="kicker">The atelier</p>
            <h2>Step inside</h2>
            <p>Garad City Center, Bole. Fittings by appointment, and a forty-eight hour hold if you need the night to decide.</p>
            <Link to="/contact">Read more</Link>
          </div>
        </section>

        <section className="statement">
          <img src={lookNightNoir} alt="Black evening set with gold buttons." />
          <p>Worn once, remembered longer.</p>
          <Link to="/shop">Shop the column</Link>
        </section>
      </main>

      <footer className="foot">
        <div className="cols">
          <div>
            <h2>Shop</h2>
            <Link to="/shop">Evening</Link>
            <Link to="/shop">New arrivals</Link>
            <Link to="/favorites">Favorites</Link>
          </div>
          <div>
            <h2>Visit</h2>
            <Link to="/contact">The atelier</Link>
            <Link to="/reservations">Reservations</Link>
            <a href="tel:+251984870000">+251 98 487 0000</a>
            <p>Garad City Center, Bole, Addis Ababa</p>
          </div>
          <form onSubmit={join}>
            <h2>The list</h2>
            <p>New pieces, before they reach the floor.</p>
            <label className="sr" htmlFor="list-email">Email</label>
            <input id="list-email" type="email" required autoComplete="email" placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} />
            <button type="submit">Join</button>
          </form>
        </div>
        <p className="legal">© {new Date().getFullYear()} Ree's Closet</p>
      </footer>
    </div>
  );
};

export default MaisonLanding;
