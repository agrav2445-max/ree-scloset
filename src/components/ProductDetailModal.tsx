import { useState, useMemo, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Product } from "@/data/products";
import { formatETB } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Heart, CalendarCheck, Share2, Lock, UserCheck } from "lucide-react";
import { useStore } from "@/hooks/use-store";
import { useERPStore } from "@/hooks/use-erp-store";
import { useAuthStore } from "@/hooks/use-auth-store";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { mediaUrl, mediaUrls } from "@/lib/media";

interface ProductDetailModalProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    /** Shirt icon: show the cloth-only photo. Person icon: the model wearing it. */
    showGarment?: boolean;
}

const ProductDetailModal = ({ product, isOpen, onClose, showGarment = false }: ProductDetailModalProps) => {
    const erp = useERPStore();
    const auth = useAuthStore();
    const currentUser = auth.currentUser;
    const { toggleFavorite, isFavorite, reserveProduct, releaseReservation, isReserved } = useStore();
    const navigate = useNavigate();

    const productVariants = useMemo(
        () => (product ? erp.variants.filter(v => v.product_id === product.id) : []),
        [erp.variants, product?.id]
    );

    const gallery = useMemo(() => {
        if (!product) return ["/placeholder.svg"];
        const fromErp = (product as any).images?.length
            ? mediaUrls((product as any).images)
            : null;
        if (fromErp) return fromErp;
        return [mediaUrl(product.image)];
    }, [product]);

    const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        if (!product) return;
        setSelectedVariantId(productVariants[0]?.id || null);
        setActiveImage(showGarment && gallery.length > 1 ? 1 : 0);
    }, [product?.id, productVariants, showGarment, gallery.length]);

    const favorited = isFavorite(product?.id || "");
    const currentVariantId = selectedVariantId || productVariants[0]?.id || product?.id || "";
    const selectedVariant = productVariants.find(v => v.id === currentVariantId);

    const ACTIVE_RESERVATION = [
        "pending",
        "confirmed_prepaid",
        "confirmed_paid_fully",
        "confirmed_no_prepayment",
        "reserved",
    ] as const;

    const hasActiveFitting = useMemo(() => {
        if (!currentUser || !currentVariantId) return false;
        return erp.reservations.some(
            (r) =>
                r.product_variant_id === currentVariantId &&
                (r.customer_phone === currentUser.phone || r.customer_name === currentUser.name) &&
                ACTIVE_RESERVATION.includes(r.status as (typeof ACTIVE_RESERVATION)[number])
        );
    }, [currentVariantId, erp.reservations, currentUser]);

    // Drop stale local locks once a fitting is completed/cancelled so they can book again
    useEffect(() => {
        if (!currentVariantId) return;
        if (!hasActiveFitting && isReserved(currentVariantId)) {
            releaseReservation(currentVariantId);
        }
    }, [currentVariantId, hasActiveFitting, isReserved, releaseReservation]);

    const isVariantReserved = hasActiveFitting;

    if (!product) return null;

    const handleFavorite = () => {
        toggleFavorite(product.id);
        toast.success(favorited ? "Removed from favorites" : "Added to favorites");
    };

    const handleReserve = async () => {
        if (!currentUser) {
            toast.error("Please sign in to reserve a fitting.", {
                action: {
                    label: "Sign In",
                    onClick: () => { onClose(); navigate("/auth"); }
                }
            });
            return;
        }

        const isERPProduct = erp.products.some(p => p.id === product.id);

        try {
            if (isERPProduct) {
                const variantId = selectedVariantId || productVariants[0]?.id;

                if (!variantId) {
                    toast.error("Please select a size and color before reserving.");
                    return;
                }

                const selectedV = erp.variants.find(v => v.id === variantId);
                if (!selectedV) {
                    toast.error("Selected size/color is no longer available. Please choose again.");
                    return;
                }

                const variantDesc = `${selectedV.size} / ${selectedV.color}`;

                await erp.requestReservation({
                    customer_name: currentUser.name,
                    customer_phone: currentUser.phone || "N/A",
                    product_variant_id: variantId,
                    notes: `Requested: ${product.name} — ${variantDesc}`
                });

                reserveProduct(variantId);
            } else {
                reserveProduct(product.id);
            }

            toast.success(
                selectedVariant
                    ? `Fitting reserved for ${selectedVariant.size} / ${selectedVariant.color}`
                    : "Fitting reserved! We'll be in touch shortly."
            );
            onClose();
        } catch (err: any) {
            console.error("Reservation Error:", err);
            toast.error(err?.message || "Could not reserve — item may be out of stock.");
        }
    };

    const mainImage = gallery[activeImage] || gallery[0];

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-xl border-primary/20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">

                    <div className="space-y-4">
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4efe8]">
                            <img src={mainImage} alt={product.name} className="absolute inset-0 h-full w-full object-cover object-center" />
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {gallery.slice(0, 8).map((img, i) => (
                                <button
                                    key={`${img}-${i}`}
                                    type="button"
                                    onClick={() => setActiveImage(i)}
                                    className={`aspect-square bg-muted rounded-md overflow-hidden border transition-opacity ${
                                        activeImage === i ? "border-primary opacity-100" : "border-primary/5 opacity-60 hover:opacity-100"
                                    }`}
                                >
                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col space-y-6">
                        <div>
                            <span className="text-primary font-body text-[10px] tracking-[0.3em] uppercase mb-2 block">
                                {product.category}
                            </span>
                            <DialogTitle className="font-display text-4xl md:text-5xl font-light tracking-tight mb-2">
                                {product.name}
                            </DialogTitle>
                            <p className="text-2xl font-body text-primary/80">
                                {formatETB(Number(selectedVariant?.selling_price || product.price))}
                            </p>
                        </div>

                        <DialogDescription className="text-muted-foreground leading-relaxed font-body text-base">
                            {product.description}
                        </DialogDescription>

                        <div className="space-y-4 py-4 border-y border-primary/5">
                            <div className="space-y-2">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/40 block">
                                    Select Size & Color
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {productVariants.map(v => (
                                        <button
                                            key={v.id}
                                            type="button"
                                            onClick={() => setSelectedVariantId(v.id)}
                                            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all ${
                                                selectedVariantId === v.id
                                                    ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                                    : "bg-transparent text-gray-400 border-gray-100 hover:border-primary/30"
                                            }`}
                                        >
                                            {v.size} / {v.color}
                                            {v.selling_price && v.selling_price !== product.price && (
                                                <span className="ml-2 opacity-60">(${v.selling_price})</span>
                                            )}
                                        </button>
                                    ))}
                                    {productVariants.length === 0 && (
                                        <p className="text-[10px] text-gray-300 italic">No specific variants available.</p>
                                    )}
                                </div>
                                {selectedVariant && (
                                    <p className="text-[11px] text-primary font-medium pt-1">
                                        Selected: <span className="font-bold uppercase tracking-widest">{selectedVariant.size} / {selectedVariant.color}</span>
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 pt-4">
                            <div className="flex flex-col gap-3">
                                {currentUser && (
                                    <div className="flex items-center gap-2 text-[10px] text-emerald-600 font-bold uppercase tracking-widest bg-emerald-50 px-4 py-2.5 rounded-xl border border-emerald-100">
                                        <UserCheck size={13} />
                                        Booking as <span className="font-black">{currentUser.name}</span>
                                    </div>
                                )}

                                <Button
                                    onClick={handleReserve}
                                    disabled={isVariantReserved || (productVariants.length > 0 && !selectedVariantId)}
                                    className="w-full h-14 bg-primary text-primary-foreground hover:bg-primary/90 rounded-none tracking-[0.2em] text-xs uppercase"
                                >
                                    {isVariantReserved ? (
                                        <><CalendarCheck className="mr-2 h-4 w-4" /> FITTING ALREADY OPEN</>
                                    ) : currentUser ? (
                                        <><CalendarCheck className="mr-2 h-4 w-4" /> RESERVE FOR FITTING</>
                                    ) : (
                                        <><Lock className="mr-2 h-4 w-4" /> SIGN IN TO RESERVE</>
                                    )}
                                </Button>

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={handleFavorite}
                                        className={`flex-1 h-12 rounded-none border-primary/20 hover:border-primary transition-all duration-300 ${favorited ? "bg-primary/5 text-primary border-primary" : ""}`}
                                    >
                                        <Heart className={`mr-2 h-4 w-4 ${favorited ? "fill-primary" : ""}`} />
                                        {favorited ? "FAVORITED" : "ADD TO FAVORITES"}
                                    </Button>

                                    <Button variant="outline" className="w-12 h-12 p-0 rounded-none border-primary/20 hover:border-primary">
                                        <Share2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest pt-4 border-t border-primary/10">
                                <p>Complimentary alterations included</p>
                                <p className="mt-1">Free boutique pickup available</p>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ProductDetailModal;
