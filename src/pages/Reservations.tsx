import { useState, useMemo } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { products } from "@/data/products";
import { useStore } from "@/hooks/use-store";
import { Calendar, CheckCircle2, MapPin, Ticket, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";

import { useERPStore } from "@/hooks/use-erp-store";
import { useAuthStore } from "@/hooks/use-auth-store";
import { mediaUrl } from "@/lib/media";
import ListFilterBar from "@/components/ListFilterBar";
import { reservationPrice } from "@/components/ReservationPaymentDialog";
import { formatETB } from "@/lib/money";

const Reservations = () => {
    const [selectedTicket, setSelectedTicket] = useState<any>(null);
    const [statusFilter, setStatusFilter] = useState("all");
    const erp = useERPStore();
    const { currentUser } = useAuthStore();
    const { reservations: localReservations } = useStore();

    const userReservations = useMemo(() => {
        if (!currentUser) return [];
        const dbReservations = erp.reservations.filter(r =>
            r.customer_phone === currentUser.phone ||
            r.customer_name?.toLowerCase() === currentUser.name?.toLowerCase()
        );

        const dummyReservations = localReservations
            .filter(id => products.some(p => p.id === id))
            .map((id, index) => ({
                id: `mock-${id}-${index}`,
                customer_name: currentUser.name,
                customer_phone: currentUser.phone,
                product_variant_id: id,
                status: 'pending',
                created_at: new Date().toISOString()
            } as any));

        return [...dbReservations, ...dummyReservations];
    }, [erp.reservations, currentUser, localReservations]);

    const reservedItems = useMemo(() => {
        return userReservations.map((res) => {
            const variant = erp.variants.find((v) => v.id === res.product_variant_id) || (res as any).variant;
            const product =
                erp.products.find((p) => p.id === variant?.product_id) ||
                (res as any).variant?.product ||
                products.find((p) => p.id === res.product_variant_id);

            const images = product?.images || [];
            const price = reservationPrice(variant, product);
            const paid = Number(res.prepayment_amount || 0);
            const due = Math.max(0, price - paid);

            return {
                ...res,
                productName: product?.name || "Reserved Piece",
                productImage: images[0] ? mediaUrl(images[0]) : undefined,
                sizeColor: variant ? `${variant.size} / ${variant.color}` : undefined,
                variantSku: variant?.sku,
                price,
                paid,
                due,
            };
        }).filter((item) => {
            if (statusFilter === "all") return true;
            if (statusFilter === "open") {
                return !["completed", "cancelled", "expired"].includes(item.status);
            }
            return item.status === statusFilter;
        });
    }, [userReservations, erp.variants, erp.products, statusFilter]);

    const filterOptions = useMemo(() => {
        const all = userReservations;
        const count = (pred: (r: (typeof all)[0]) => boolean) => all.filter(pred).length;
        return [
            { id: "all", label: "All", count: all.length },
            { id: "open", label: "Open", count: count((r) => !["completed", "cancelled", "expired"].includes(r.status)) },
            { id: "pending", label: "Pending", count: count((r) => r.status === "pending" || r.status === "reserved") },
            { id: "completed", label: "Completed", count: count((r) => r.status === "completed") },
        ];
    }, [userReservations]);

    const printTicket = () => {
        if (!selectedTicket) return;

        const ref = String(selectedTicket.id || "").slice(0, 8).toUpperCase() || "--------";
        const booked = selectedTicket.created_at
            ? new Date(selectedTicket.created_at).toLocaleString()
            : "—";
        const expires = selectedTicket.created_at
            ? new Date(new Date(selectedTicket.created_at).getTime() + 48 * 60 * 60 * 1000).toLocaleString()
            : "48h after booking";
        const status = String(selectedTicket.status || "").replaceAll("_", " ");
        const paid = Number(selectedTicket.paid ?? selectedTicket.prepayment_amount ?? 0).toFixed(2);
        const due = Number(selectedTicket.due ?? 0).toFixed(2);
        const notes = selectedTicket.notes
            ? `<div class="notes"><div class="label">Stylist notes</div><div>${escapeHtml(selectedTicket.notes)}</div></div>`
            : "";
        const sizeColor = selectedTicket.sizeColor
            ? `<div class="meta">${escapeHtml(selectedTicket.sizeColor)}</div>`
            : "";
        const sku = selectedTicket.variantSku
            ? `<div class="sku">SKU ${escapeHtml(selectedTicket.variantSku)}</div>`
            : "";

        const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Fitting Ticket ${ref}</title>
  <style>
    @page { margin: 12mm; size: A4; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: #111;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .ticket { max-width: 520px; margin: 0 auto; border: 1px solid #111; }
    .header { border-bottom: 4px solid #111; padding: 28px 32px 22px; text-align: center; }
    .brand { font-family: system-ui, sans-serif; font-size: 10px; letter-spacing: 0.45em; text-transform: uppercase; color: #666; margin: 0 0 8px; }
    h1 { font-size: 32px; font-weight: 400; letter-spacing: 0.02em; text-transform: uppercase; margin: 0 0 12px; }
    .ref { display: inline-block; font-family: ui-monospace, monospace; font-size: 13px; letter-spacing: 0.2em; border: 1px solid #111; padding: 6px 12px; }
    .body { padding: 28px 32px 32px; }
    .row { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 22px; }
    .col { flex: 1; }
    .col.right { text-align: right; }
    .label { font-family: system-ui, sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: #777; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin-bottom: 8px; }
    .name { font-size: 20px; margin: 0; }
    .phone, .meta, .sku { font-family: system-ui, sans-serif; font-size: 12px; color: #444; margin-top: 4px; }
    .meta { text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; }
    .stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; border: 1px solid #ddd; padding: 12px; margin-bottom: 18px; }
    .stats .label { border: none; padding: 0; margin: 0 0 4px; }
    .stats .val { font-family: system-ui, sans-serif; font-size: 12px; font-weight: 700; text-transform: capitalize; }
    .dates { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 18px; font-family: system-ui, sans-serif; font-size: 11px; }
    .notes { border: 1px dashed #aaa; background: #f7f7f7; padding: 12px; margin-bottom: 18px; font-family: system-ui, sans-serif; font-size: 12px; }
    .protocol { display: flex; gap: 16px; border: 1px solid #ddd; padding: 14px; margin-bottom: 18px; align-items: flex-start; }
    .qr {
      width: 72px; height: 72px; flex-shrink: 0;
      background:
        linear-gradient(#111 0 0) 0 0 / 25% 25%,
        linear-gradient(#111 0 0) 100% 0 / 25% 25%,
        linear-gradient(#111 0 0) 0 100% / 25% 25%,
        linear-gradient(#111 0 0) 100% 100% / 25% 25%,
        repeating-linear-gradient(90deg, #111 0 4px, transparent 4px 8px) 18px 18px / 36px 36px,
        repeating-linear-gradient(0deg, #111 0 4px, transparent 4px 8px) 18px 18px / 36px 36px;
      background-repeat: no-repeat;
      border: 1px solid #111;
    }
    .protocol h2 { font-family: system-ui, sans-serif; font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; margin: 4px 0 6px; }
    .protocol p { font-family: system-ui, sans-serif; font-size: 11px; color: #555; line-height: 1.45; margin: 0; }
    .footer { border-top: 1px solid #ddd; padding-top: 12px; text-align: center; font-family: system-ui, sans-serif; }
    .footer .tag { font-size: 9px; letter-spacing: 0.25em; text-transform: uppercase; color: #888; margin: 0 0 4px; }
    .footer .code { font-family: ui-monospace, monospace; font-size: 10px; color: #666; margin: 0; }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <p class="brand">Rina's Closet</p>
      <h1>Fitting Ticket</h1>
      <div class="ref">REF ${escapeHtml(ref)}</div>
    </div>
    <div class="body">
      <div class="row">
        <div class="col">
          <div class="label">Customer</div>
          <p class="name">${escapeHtml(selectedTicket.customer_name || "—")}</p>
          <div class="phone">${escapeHtml(selectedTicket.customer_phone || "—")}</div>
        </div>
        <div class="col right">
          <div class="label">Garment</div>
          <p class="name" style="font-size:18px">${escapeHtml(selectedTicket.productName || "Reserved Piece")}</p>
          ${sizeColor}
          ${sku}
        </div>
      </div>
      <div class="stats">
        <div><div class="label">Status</div><div class="val">${escapeHtml(status)}</div></div>
        <div><div class="label">Paid</div><div class="val">${formatETB(paid)}</div></div>
        <div><div class="label">Balance Due</div><div class="val">${formatETB(due)}</div></div>
      </div>
      <div class="dates">
        <div><div class="label">Booked</div><div>${escapeHtml(booked)}</div></div>
        <div style="text-align:right"><div class="label">Hold expires</div><div>${escapeHtml(expires)}</div></div>
      </div>
      ${notes}
      <div class="protocol">
        <div class="qr" aria-hidden="true"></div>
        <div>
          <h2>Central Boutique Protocol</h2>
          <p>Present this ticket to your stylist at Central Boutique, Room 402 for your scheduled fitting. Hold expires 48 hours after booking.</p>
        </div>
      </div>
      <div class="footer">
        <p class="tag">Rina's Closet · Private Fitting</p>
        <p class="code">${escapeHtml(ref)} · ${escapeHtml(selectedTicket.variantSku || "NO-SKU")}</p>
      </div>
    </div>
  </div>
</body>
</html>`;

        printViaIframe(html);
    };

    const ticketRef = selectedTicket?.id?.slice(0, 8)?.toUpperCase() || "--------";
    const bookedAt = selectedTicket?.created_at
        ? new Date(selectedTicket.created_at).toLocaleString()
        : "—";
    const expiresAt = selectedTicket?.created_at
        ? new Date(new Date(selectedTicket.created_at).getTime() + 48 * 60 * 60 * 1000).toLocaleString()
        : "48h after booking";

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />

            <main className="flex-1 container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <h1 className="font-display text-4xl tracking-tight">My Reservations</h1>
                        <p className="text-muted-foreground text-sm">View and download fitting tickets for your reserved pieces.</p>
                    </div>

                    <ListFilterBar
                        options={filterOptions}
                        value={statusFilter}
                        onChange={setStatusFilter}
                    />

                    {!currentUser ? (
                        <div className="text-center py-20 border border-dashed border-primary/20">
                            <p className="text-muted-foreground mb-4">Sign in to see your reservations.</p>
                            <Button asChild className="rounded-none">
                                <Link to="/account">Sign In</Link>
                            </Button>
                        </div>
                    ) : reservedItems.length === 0 ? (
                        <div className="text-center py-20 border border-dashed border-primary/20">
                            <Calendar className="mx-auto mb-4 opacity-30" size={40} />
                            <p className="text-muted-foreground mb-4">No reservations in this filter.</p>
                            <Button asChild variant="outline" className="rounded-none">
                                <Link to="/shop">Browse Collection</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {reservedItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex gap-4 p-4 border border-primary/10 bg-card items-center"
                                >
                                    <div className="h-20 w-16 bg-muted overflow-hidden shrink-0">
                                        {item.productImage ? (
                                            <img src={item.productImage} alt="" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center">
                                                <Ticket size={20} className="opacity-20" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0 space-y-1">
                                        <h3 className="font-display text-lg truncate">{item.productName}</h3>
                                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                                            {item.sizeColor || "Variant pending"}
                                        </p>
                                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                                            <span className="capitalize flex items-center gap-1">
                                                <CheckCircle2 size={12} /> {String(item.status).replaceAll("_", " ")}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <MapPin size={12} /> Central Boutique
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <Button
                                            variant="outline"
                                            onClick={() => setSelectedTicket(item)}
                                            className="rounded-none border-primary/20 hover:border-primary text-[10px] tracking-widest uppercase h-10"
                                        >
                                            VIEW TICKET
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Dialog open={!!selectedTicket} onOpenChange={(open) => !open && setSelectedTicket(null)}>
                <DialogContent className="max-w-md p-0 overflow-hidden bg-white border-none shadow-2xl rounded-none">
                    <div className="bg-white text-black">
                        <div className="border-b-4 border-black px-8 pt-8 pb-6 text-center">
                            <p className="text-[10px] tracking-[0.45em] uppercase font-semibold text-neutral-500 mb-2">Rina&apos;s Closet</p>
                            <DialogTitle className="font-display text-3xl tracking-tight uppercase mb-2">Fitting Ticket</DialogTitle>
                            <p className="font-mono text-sm tracking-widest border border-black inline-block px-3 py-1">
                                REF {ticketRef}
                            </p>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-neutral-500 border-b border-neutral-200 pb-1">Customer</p>
                                    <div>
                                        <p className="font-display text-xl leading-tight">{selectedTicket?.customer_name}</p>
                                        <p className="text-sm text-neutral-600 mt-1">{selectedTicket?.customer_phone || "—"}</p>
                                    </div>
                                </div>
                                <div className="space-y-3 text-right">
                                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-neutral-500 border-b border-neutral-200 pb-1">Garment</p>
                                    <div>
                                        <p className="font-display text-lg leading-tight">{selectedTicket?.productName}</p>
                                        {selectedTicket?.sizeColor && (
                                            <p className="text-xs font-semibold uppercase tracking-wider mt-1">
                                                {selectedTicket.sizeColor}
                                            </p>
                                        )}
                                        {selectedTicket?.variantSku && (
                                            <p className="text-[11px] font-mono text-neutral-500 mt-1">SKU {selectedTicket.variantSku}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3 border border-neutral-200 p-3">
                                <div>
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold">Status</p>
                                    <p className="text-xs font-bold capitalize mt-1">
                                        {String(selectedTicket?.status || "").replaceAll("_", " ")}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold">Paid</p>
                                    <p className="text-xs font-bold mt-1">
                                        {formatETB(Number(selectedTicket?.paid || selectedTicket?.prepayment_amount || 0))}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold">Balance Due</p>
                                    <p className="text-xs font-bold mt-1">
                                        {formatETB(Number(selectedTicket?.due ?? 0))}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-[11px]">
                                <div>
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold mb-1">Booked</p>
                                    <p className="font-medium">{bookedAt}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold mb-1">Hold expires</p>
                                    <p className="font-medium">{expiresAt}</p>
                                </div>
                            </div>

                            {selectedTicket?.notes && (
                                <div className="border border-dashed border-neutral-300 p-3 bg-neutral-50">
                                    <p className="text-[8px] uppercase tracking-widest text-neutral-400 font-bold mb-1">Stylist notes</p>
                                    <p className="text-xs leading-relaxed">{selectedTicket.notes}</p>
                                </div>
                            )}

                            <div className="flex items-start gap-4 border border-neutral-200 p-4">
                                <QrCode size={72} strokeWidth={1.25} className="shrink-0" />
                                <div className="space-y-1 pt-1">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.15em]">Central Boutique Protocol</p>
                                    <p className="text-[11px] text-neutral-600 leading-relaxed">
                                        Present this ticket to your stylist at Central Boutique, Room 402 for your scheduled fitting. Hold expires 48 hours after booking.
                                    </p>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-neutral-200 text-center space-y-1">
                                <p className="text-[9px] uppercase tracking-[0.25em] text-neutral-400">Rina&apos;s Closet · Private Fitting</p>
                                <p className="font-mono text-[10px] text-neutral-500">{ticketRef} · {selectedTicket?.variantSku || "NO-SKU"}</p>
                            </div>

                            <div className="pt-2">
                                <Button className="w-full rounded-none" onClick={printTicket}>
                                    DOWNLOAD PDF
                                </Button>
                                <p className="text-[10px] text-muted-foreground text-center mt-2">
                                    A print window opens — choose &quot;Save as PDF&quot;.
                                </p>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
};

function escapeHtml(value: string) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function printViaIframe(html: string) {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "800px";
    iframe.style.height = "1100px";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
        document.body.removeChild(iframe);
        return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const runPrint = () => {
        try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
        } finally {
            setTimeout(() => {
                if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            }, 1500);
        }
    };

    setTimeout(runPrint, 250);
}

export default Reservations;
