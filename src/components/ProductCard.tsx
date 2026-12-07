import { Heart } from "lucide-react";
import ProductHoverImage from "./ProductHoverImage";
import { formatETB } from "@/lib/money";

type ProductCardProps = {
  name: string;
  images: string[];
  price?: number | string;
  category?: string;
  tag?: string;
  favorited?: boolean;
  showGarment?: boolean;
  onClick?: () => void;
  onFavorite?: (e: React.MouseEvent) => void;
};

const ProductCard = ({
  name,
  images,
  price,
  category,
  tag,
  favorited,
  showGarment = false,
  onClick,
  onFavorite,
}: ProductCardProps) => (
  <article className="group cursor-pointer" onClick={onClick}>
    <div className="relative aspect-[3/4] overflow-hidden bg-[#f4efe8]">
      <ProductHoverImage
        images={images}
        alt={name}
        showGarment={showGarment}
        className="absolute inset-0 h-full w-full"
      />
      {tag ? (
        <span className="absolute top-3 left-3 z-10 font-body text-[8px] tracking-[0.22em] uppercase text-foreground/70">
          {tag}
        </span>
      ) : null}
      {onFavorite ? (
        <button
          type="button"
          onClick={onFavorite}
          className={`absolute top-3 right-3 z-10 p-2 text-foreground/70 transition-opacity ${
            favorited ? "text-primary" : "opacity-80 hover:opacity-100"
          }`}
          aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart size={16} strokeWidth={1.4} className={favorited ? "fill-primary" : ""} />
        </button>
      ) : null}
    </div>
    <div className="pt-3 pb-1 text-center">
      {category ? (
        <p className="font-body text-[9px] tracking-[0.28em] uppercase text-muted-foreground mb-1">{category}</p>
      ) : null}
      <h3 className="font-display text-[17px] md:text-xl font-normal leading-snug text-foreground">{name}</h3>
      {price != null && price !== "" ? (
        <p className="font-body text-[13px] text-foreground/70 mt-1">{formatETB(price)}</p>
      ) : null}
    </div>
  </article>
);

export default ProductCard;
