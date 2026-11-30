import {
  lookWhiteLace,
  lookIvorySuit,
  lookNightNoir,
  lookNavyStars,
  lookCobalt,
  lookBlushSuit,
  lookChampagne,
  lookCoral,
} from "@/assets/looks";

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  images?: string[];
  tag?: string;
  featured?: boolean;
  description: string;
  category: string;
  modelUrl?: string;
  sizes?: string[];
  colors?: string[];
}

export const products: Product[] = [
  {
    id: "1",
    name: "White Lace Column",
    price: 289,
    image: lookWhiteLace,
    tag: "New",
    featured: true,
    category: "Evening",
    description: "Sheer lace over a fitted column — photographed on the boutique floor. For evenings that should be remembered.",
  },
  {
    id: "2",
    name: "Ivory Lace Suit",
    price: 199,
    image: lookIvorySuit,
    category: "Cocktail",
    description: "Ivory peplum and lace sleeves. A day-to-dinner suit that still feels like an occasion.",
  },
  {
    id: "3",
    name: "Night Noir Set",
    price: 349,
    image: lookNightNoir,
    tag: "Best Seller",
    category: "Evening",
    description: "Sleeveless black with gold buttons and lace hem. City lights, a terrace, then home.",
  },
  {
    id: "4",
    name: "Navy Star Suit",
    price: 179,
    image: lookNavyStars,
    category: "Casual",
    description: "Navy with star-embroidered tulle sleeves and hem. Quiet sparkle for after-hours.",
  },
  {
    id: "5",
    name: "Cobalt Coat Dress",
    price: 399,
    image: lookCobalt,
    tag: "Exclusive",
    featured: true,
    category: "Evening",
    description: "The color that arrives. Structured cobalt with puff sleeves and a jewel buckle.",
  },
  {
    id: "6",
    name: "Blush Lace Suit",
    price: 159,
    image: lookBlushSuit,
    category: "Summer",
    description: "Blush peplum over lace. Soft, fitted, and photographed in-house.",
  },
  {
    id: "7",
    name: "Champagne Lace",
    price: 329,
    image: lookChampagne,
    category: "Evening",
    description: "Champagne lace from neck to hem. Bridal or gala — whichever you call the night.",
  },
  {
    id: "8",
    name: "Coral Coat Dress",
    price: 189,
    image: lookCoral,
    category: "Summer",
    description: "Hot coral coat dress with puff sleeves. Walk-in color for the boutique floor.",
  },
];
