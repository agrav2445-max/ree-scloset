
import { useState, useMemo, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useStore } from "@/hooks/use-store";
import { Search, Filter, SlidersHorizontal, UserRound, Shirt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ProductDetailModal from "@/components/ProductDetailModal";
import ProductCard from "@/components/ProductCard";
import { toast } from "sonner";

import { useERPStore } from "@/hooks/use-erp-store";
import { mediaUrls } from "@/lib/media";
import { products as catalog } from "@/data/products";

const Shop = () => {
    const erp = useERPStore();
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [sortBy, setSortBy] = useState("featured");
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [garmentView, setGarmentView] = useState(false);
    const { toggleFavorite, isFavorite } = useStore();

    const usingCatalog = erp.products.length === 0;

    const collection = useMemo(() => {
        const looks = catalog.map((p) => p.image);
        const fill = (image: string | undefined, images: string[] | undefined, index: number) => {
            const real = (images || []).filter((src) => src && !src.includes("placeholder"));
            if (real.length) return { image: real[0], images: real };
            const standIn = image && !image.includes("placeholder") ? image : looks[index % looks.length];
            return { image: standIn, images: [standIn] };
        };
        if (usingCatalog) {
            return catalog.map((p, index) => ({
                ...p,
                ...fill(p.image, p.images, index),
            }));
        }
        return erp.products.map((p, index) => {
            const imgs = mediaUrls(p.images);
            const photo = fill(imgs[0], imgs, index);
            return {
                id: p.id,
                name: p.name,
                price: p.selling_price,
                image: photo.image,
                images: photo.images,
                category: p.category_id,
                description: p.description,
                featured: false,
                sizes: p.sizes,
                colors: p.colors
            };
        });
    }, [erp.products, usingCatalog]);

    const categories = useMemo(() => {
        return ["all", ...new Set(collection.map((p) => p.category.toLowerCase()))];
    }, [collection]);

    const filteredProducts = useMemo(() => {
        let result = collection.filter((p) => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = category === "all" || p.category.toLowerCase() === category;

            // Stock Check: Only show if there is physical stock available
            // 1. Find all variants for this product
            const variants = erp.variants.filter(v => v.product_id === p.id);
            const variantIds = variants.map(v => v.id);

            // 2. Add product.id itself if it's being used as a variant ID fallback (common in this app)
            if (!variantIds.includes(p.id)) variantIds.push(p.id);

            // 3. Check if any batch for these variants has quantity > 0
            const hasStock = erp.batches.some(b =>
                variantIds.includes(b.product_variant_id) &&
                (b.quantity_remaining - (b.quantity_reserved || 0)) > 0
            );

            if (usingCatalog) return matchesSearch && matchesCategory;
            return matchesSearch && matchesCategory && hasStock;
        });

        if (sortBy === "price-low") {
            result.sort((a, b) => a.price - b.price);
        } else if (sortBy === "price-high") {
            result.sort((a, b) => b.price - a.price);
        } else if (sortBy === "featured") {
            result.sort((a, b) => ((b as any).featured ? 1 : 0) - ((a as any).featured ? 1 : 0));
        }

        return result;
    }, [collection, search, category, sortBy, erp.batches, erp.variants, usingCatalog]);

    const handleFavorite = (e: React.MouseEvent, productId: string) => {
        e.stopPropagation();
        const saved = isFavorite(productId);
        toggleFavorite(productId);
        toast.success(saved ? "Removed from favorites" : "Added to favorites");
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />

            <main className="flex-grow container py-10">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-12 text-center">
                        <h1 className="font-display text-5xl md:text-6xl font-light tracking-tight mb-4 uppercase">The Collection</h1>
                        <div className="w-16 h-px bg-primary mx-auto mb-6" />
                        <p className="font-body text-muted-foreground italic max-w-2xl mx-auto">
                            Exquisite designs, handcrafted for your most memorable moments. Explore our full range of luxury evening wear and accessories.
                        </p>
                    </div>

                    {/* Filters Bar */}
                    <div className="flex flex-col md:flex-row gap-4 mb-10 items-center justify-between bg-muted/20 p-4 border border-primary/5 rounded-sm">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search collection..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 h-11 bg-background border-primary/10 rounded-none focus-visible:ring-primary/20"
                            />
                        </div>

                        <div className="flex flex-wrap gap-4 w-full md:w-auto">
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger className="w-full md:w-40 h-11 rounded-none border-primary/10 bg-background flex gap-2">
                                    <Filter className="h-4 w-4 text-muted-foreground" />
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat} className="capitalize">
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-full md:w-48 h-11 rounded-none border-primary/10 bg-background">
                                    <SlidersHorizontal className="h-4 w-4 text-muted-foreground mr-2" />
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="featured">Featured First</SelectItem>
                                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Results Info */}
                    <div className="mb-6 flex items-center justify-between gap-4">
                        <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">
                            Showing {filteredProducts.length} results
                        </p>
                        <div className="flex items-center gap-1 border border-foreground/10">
                            <button
                                type="button"
                                onClick={() => setGarmentView(false)}
                                className={`p-2.5 ${!garmentView ? "bg-foreground text-background" : "text-foreground/50 hover:text-foreground"}`}
                                aria-label="Show the model wearing the piece"
                                title="On the model"
                            >
                                <UserRound size={16} strokeWidth={1.5} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setGarmentView(true)}
                                className={`p-2.5 ${garmentView ? "bg-foreground text-background" : "text-foreground/50 hover:text-foreground"}`}
                                aria-label="Show the cloth only"
                                title="Cloth only"
                            >
                                <Shirt size={16} strokeWidth={1.5} />
                            </button>
                        </div>
                    </div>

                    {/* Grid */}
                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    name={product.name}
                                    images={product.images?.length ? product.images : [product.image]}
                                    price={product.price}
                                    category={product.category}
                                    tag={(product as any).tag}
                                    favorited={isFavorite(product.id)}
                                    showGarment={garmentView}
                                    onClick={() => setSelectedProduct(product)}
                                    onFavorite={(e) => handleFavorite(e, product.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-muted/20 border border-dashed border-primary/10">
                            <Search className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                            <p className="font-body text-muted-foreground uppercase tracking-widest text-sm">
                                No products found matching your filters.
                            </p>
                            <Button
                                variant="ghost"
                                onClick={() => { setSearch(""); setCategory("all"); }}
                                className="mt-4 text-primary hover:bg-primary/5 underline underline-offset-4 rounded-none h-auto p-0"
                            >
                                Clear all filters
                            </Button>
                        </div>
                    )}
                </div>
            </main>

            <ProductDetailModal
                product={selectedProduct}
                isOpen={!!selectedProduct}
                showGarment={garmentView}
                onClose={() => setSelectedProduct(null)}
            />
            <Footer />
        </div>
    );
};

export default Shop;
