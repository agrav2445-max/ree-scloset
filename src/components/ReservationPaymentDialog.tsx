import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mediaUrl } from "@/lib/media";
import { formatETB } from "@/lib/money";
import { Upload, X } from "lucide-react";

export type PaymentDialogMode = "partial" | "settle";

export interface ReservationPaymentTarget {
    id: string;
    customerName: string;
    productName: string;
    variantLabel?: string;
    sellingPrice: number;
    alreadyPaid: number;
    existingProof?: string | null;
}

interface ReservationPaymentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    reservation: ReservationPaymentTarget | null;
    /** partial = record deposit only; settle = take remaining (if any) and finalize sale */
    mode: PaymentDialogMode;
    onSubmit: (payload: {
        amount: number;
        method: string;
        proof?: string;
        finalize: boolean;
    }) => Promise<void>;
}

export function reservationPrice(variant?: { selling_price?: number } | null, product?: { selling_price?: number } | null) {
    return Number(variant?.selling_price || product?.selling_price || 0);
}

export default function ReservationPaymentDialog({
    open,
    onOpenChange,
    reservation,
    mode,
    onSubmit,
}: ReservationPaymentDialogProps) {
    const price = Number(reservation?.sellingPrice || 0);
    const paid = Number(reservation?.alreadyPaid || 0);
    const due = Math.max(0, price - paid);

    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState<"Cash" | "Transfer/Online">("Cash");
    const [proof, setProof] = useState<string | undefined>();
    const [proofName, setProofName] = useState<string>("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        if (!open || !reservation) return;
        const nextDue = Math.max(0, Number(reservation.sellingPrice || 0) - Number(reservation.alreadyPaid || 0));
        setAmount(mode === "settle" ? (nextDue > 0 ? String(nextDue) : "0") : (nextDue > 0 ? String(nextDue) : ""));
        setMethod("Cash");
        setProof(undefined);
        setProofName("");
        setError("");
        setBusy(false);
    }, [open, reservation?.id, mode, reservation?.sellingPrice, reservation?.alreadyPaid]);

    if (!reservation) return null;

    const parsedAmount = Number(amount);
    const finalize = mode === "settle";

    const handleFile = (file?: File | null) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Payment proof must be an image.");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setProof(String(reader.result));
            setProofName(file.name);
            setMethod("Transfer/Online");
            setError("");
        };
        reader.readAsDataURL(file);
    };

    const handleConfirm = async () => {
        setError("");
        if (finalize && due <= 0) {
            // Already fully paid — just close the sale
            setBusy(true);
            try {
                await onSubmit({ amount: 0, method, proof, finalize: true });
                onOpenChange(false);
            } catch (e: any) {
                setError(e?.message || "Could not finalize sale");
            } finally {
                setBusy(false);
            }
            return;
        }

        if (!parsedAmount || parsedAmount <= 0) {
            setError("Enter a payment amount greater than 0.");
            return;
        }
        if (price > 0 && paid + parsedAmount > price + 0.009) {
            setError(`Amount is too high. Balance due is ${formatETB(due)}.`);
            return;
        }
        if (finalize && price > 0 && parsedAmount + 0.009 < due) {
            setError(`To close the sale, collect the full balance of ${formatETB(due)}.`);
            return;
        }

        setBusy(true);
        try {
            await onSubmit({
                amount: parsedAmount,
                method: proof ? "Transfer/Online" : method,
                proof,
                finalize,
            });
            onOpenChange(false);
        } catch (e: any) {
            setError(e?.message || "Payment failed");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="font-display text-xl">
                        {finalize ? "Collect balance & close sale" : "Record payment"}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        {reservation.customerName} · {reservation.productName}
                        {reservation.variantLabel ? ` · ${reservation.variantLabel}` : ""}
                    </DialogDescription>
                </DialogHeader>

                <div className="rounded-xl border border-border/60 bg-muted/30 p-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Selling price</span>
                        <span className="font-semibold tabular-nums">{formatETB(price)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Already paid</span>
                        <span className="font-semibold tabular-nums text-emerald-600">{formatETB(paid)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border/50 pt-2">
                        <span className="font-medium">Balance due</span>
                        <span className={`font-bold tabular-nums ${due > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                            {formatETB(due)}
                        </span>
                    </div>
                </div>

                {reservation.existingProof && (
                    <a
                        href={mediaUrl(reservation.existingProof)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 underline"
                    >
                        View previously attached proof
                    </a>
                )}

                {!(finalize && due <= 0) && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="pay-amount">
                                {finalize ? "Amount to collect now" : "Payment amount"}
                            </Label>
                            <Input
                                id="pay-amount"
                                type="number"
                                min="0"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder={due > 0 ? due.toFixed(2) : "0.00"}
                            />
                            {finalize && due > 0 && (
                                <p className="text-[11px] text-muted-foreground">
                                    Defaults to the remaining {formatETB(due)}. Change only if collecting a different amount before closing.
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Payment method</Label>
                            <div className="flex gap-2">
                                {(["Cash", "Transfer/Online"] as const).map((m) => (
                                    <Button
                                        key={m}
                                        type="button"
                                        size="sm"
                                        variant={method === m ? "default" : "outline"}
                                        className="flex-1"
                                        onClick={() => setMethod(m)}
                                    >
                                        {m}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Payment proof (optional)</Label>
                            {proof ? (
                                <div className="flex items-center gap-3 rounded-lg border p-2">
                                    <img src={proof} alt="Proof" className="h-14 w-14 rounded object-cover" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium truncate">{proofName || "Attached"}</p>
                                        <p className="text-[10px] text-muted-foreground">Will be saved with this payment</p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="h-8 w-8"
                                        onClick={() => {
                                            setProof(undefined);
                                            setProofName("");
                                        }}
                                    >
                                        <X size={14} />
                                    </Button>
                                </div>
                            ) : (
                                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-4 text-xs text-muted-foreground hover:bg-muted/40">
                                    <Upload size={14} />
                                    Attach transfer screenshot
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => handleFile(e.target.files?.[0])}
                                    />
                                </label>
                            )}
                        </div>
                    </div>
                )}

                {finalize && due <= 0 && (
                    <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                        Fully paid already. Confirm to finalize the sale (revenue, COGS, stock out).
                    </p>
                )}

                {error && <p className="text-sm text-rose-600">{error}</p>}

                <div className="flex gap-2 pt-2">
                    <Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="button" className="flex-1" disabled={busy} onClick={handleConfirm}>
                        {busy
                            ? "Saving…"
                            : finalize
                                ? due > 0
                                    ? `Collect ${formatETB(Number(amount) || due)} & close`
                                    : "Finalize sale"
                                : "Save payment"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
