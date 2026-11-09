import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart, Eye } from "lucide-react";
import ProductDetailModal from "./ProductDetailModal";
import { useStore } from "@/hooks/use-store";
import { toast } from "sonner";

import { useERPStore } from "@/hooks/use-erp-store";
import { mediaUrls } from "@/lib/media";
import dress1 from "@/assets/dress1.jpg";
import dress2 from "@/assets/dress2.jpg";
import dress3 from "@/assets/dress3.jpg";
import dress4 from "@/assets/dress4.jpg";
import dress5 from "@/assets/dress5.jpg";
import dress6 from "@/assets/dress6.jpg";

const ProductGrid = () => {
  const erp = useERPStore();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const { toggleFavorite, isFavorite } = useStore();

  const collection = useMemo(() => {
    return erp.products.map(p => {
      const imgs = mediaUrls(p.images);
      return {
        id: p.id,
        name: p.name,
        price: p.selling_price,
        image: imgs[0],
        images: imgs,
        category: p.category_id,
        description: p.description,
        featured: false,
        tag: "New Arrival",
        sizes: p.sizes,
        colors: p.colors
      };
    });
  }, [erp.products]);

  const handleFavorite = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    toggleFavorite(productId);
    toast.success(isFavorite(productId) ? "Removed from favorites" : "Added to favorites");
  };

  return (
    <section id="shop" className="py-20 bg-background">
      <div className="container">
        <div className="text-center mb-16">
          <p className="font-display italic text-2xl text-primary mb-1 animate-fade-in">this season</p>
          <h2 className="font-display text-5xl md:text-6xl font-light text-foreground tracking-[0.06em] mb-4 animate-fade-in-up">
            THE LOOKBOOK
          </h2>
          <p className="font-body text-sm text-muted-foreground max-w-md mx-auto mb-4">
            A living edit — what is on the floor now, ready to reserve and fit.
          </p>
          <div className="w-16 h-px bg-primary mx-auto" />
        </div>

        {/* Creative masonry-style grid */}
        {collection.length === 0 ? (
          <LookbookFallback />
        ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[280px] md:auto-rows-[320px]">
          {collection.map((product, i) => {
            const isLarge = (product as any).featured;
            const favorited = isFavorite(product.id);

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className={`group cursor-pointer relative overflow-hidden animate-fade-in-up ${isLarge ? "row-span-2 md:row-span-2" : ""
                  }`}
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  loading="lazy"
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />

                {/* Tag */}
                {(product as any).tag && (
                  <span className="absolute top-3 left-3 bg-primary/90 backdrop-blur-sm text-primary-foreground font-body text-[9px] tracking-[0.2em] uppercase px-3 py-1.5">
                    {(product as any).tag}
                  </span>
                )}

                {/* Action buttons */}
                <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                  <button
                    onClick={(e) => handleFavorite(e, product.id)}
                    className={`bg-background/80 backdrop-blur-sm p-2 hover:bg-primary hover:text-primary-foreground transition-colors duration-300 ${favorited ? "text-primary" : "text-foreground"}`}
                  >
                    <Heart size={14} strokeWidth={1.5} className={favorited ? "fill-primary" : ""} />
                  </button>
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="bg-background/80 backdrop-blur-sm text-foreground p-2 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                  >
                    <Eye size={14} strokeWidth={1.5} />
                  </button>
                </div>

                {/* Product info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="font-display text-lg text-background drop-shadow-sm">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between mt-1">
                    <p className="font-body text-sm text-background/80">${product.price}.00</p>
                    <button className="font-body text-[10px] tracking-[0.15em] uppercase text-background/80 border-b border-background/40 hover:text-background hover:border-background transition-colors pb-0.5 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}


        <div className="text-center mt-14">
          <Link
            to="/shop"
            className="inline-block border border-foreground/30 text-foreground font-body text-[11px] tracking-[0.25em] uppercase px-12 py-4 hover:bg-foreground hover:text-background transition-all duration-500 relative group"
          >
            <span className="relative z-10">View All Pieces</span>
          </Link>
        </div>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
};

const lookbookLooks = [
  { name: "Ivory Column", tag: "Evening", image: dress1 },
  { name: "Blush Drape", tag: "Atelier", image: dress2 },
  { name: "Noir Slip", tag: "Cocktail", image: dress3 },
  { name: "Garden Silk", tag: "Day", image: dress4 },
  { name: "Gold Hour", tag: "Gala", image: dress5 },
  { name: "Rose Armor", tag: "New", image: dress6 },
];

const LookbookFallback = () => (
  <div>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
      {lookbookLooks.map((look, i) => (
        <div
          key={look.name}
          className={`relative overflow-hidden h-[280px] md:h-[360px] ${i === 0 ? "md:col-span-2 md:h-[360px]" : ""}`}
        >
          <img src={look.image} alt={look.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
          <span className="absolute top-3 left-3 font-body text-[9px] tracking-[0.2em] uppercase bg-primary/90 text-primary-foreground px-3 py-1.5">
            {look.tag}
          </span>
          <p className="absolute bottom-4 left-4 font-display text-2xl text-background">{look.name}</p>
        </div>
      ))}
    </div>
    <p className="text-center font-body text-xs text-muted-foreground mt-8 tracking-widest uppercase">
      Live catalog pieces appear here once they are listed in the atelier.
    </p>
  </div>
);

export default ProductGrid;
