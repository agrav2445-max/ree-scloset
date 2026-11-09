import React, { useState, useMemo } from "react";
import { useERPStore } from "@/hooks/use-erp-store";
import { useAuthStore } from "@/hooks/use-auth-store";
import {
    Briefcase, Calendar, CheckCircle2, Clock,
    Layout, LogOut, MoreVertical, AlertCircle,
    ChevronRight, CheckCircle, XCircle, Wallet, Package,
    BarChart3, Box, ArrowDownCircle, Eye, Tag, Search,
    ShoppingBag, Receipt, User, Shield, Layers, PanelLeftClose, PanelLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { EmployeeDepartment } from "@/types/erp";
import { mediaUrl } from "@/lib/media";
import ReservationPaymentDialog, {
    reservationPrice,
    type PaymentDialogMode,
    type ReservationPaymentTarget,
} from "@/components/ReservationPaymentDialog";
import NotificationBell from "@/components/NotificationBell";
import ListFilterBar from "@/components/ListFilterBar";

// ─── Permission map ───────────────────────────────────────────────────────────
const DEPT_TABS: Record<EmployeeDepartment, string[]> = {
    sales: ["reservations", "tasks"],
    warehouse: ["stock", "tasks"],
    management: ["tasks", "reservations", "stock"],
};

const DEPT_CONFIG: Record<EmployeeDepartment, { label: string; color: string; icon: React.ReactNode; description: string }> = {
    sales: { label: "Sales", color: "bg-blue-500", icon: <ShoppingBag size={14} />, description: "Reservations · Order confirmation · Payment marking" },
    warehouse: { label: "Warehouse", color: "bg-emerald-500", icon: <Package size={14} />, description: "Stock management · Arrivals · Dispatch" },
    management: { label: "Management", color: "bg-primary", icon: <Shield size={14} />, description: "Full access to all departments" },
};

const TAB_CONFIG: Record<string, { label: string; icon: React.ReactNode }> = {
    tasks: { label: "My Tasks", icon: <Layout size={16} /> },
    reservations: { label: "Reservations", icon: <Calendar size={16} /> },
    stock: { label: "Stock & Inventory", icon: <Box size={16} /> },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const statusBadge = (status: string) => {
    const map: Record<string, string> = {
        pending: "bg-amber-50 text-amber-600",
        confirmed_prepaid: "bg-emerald-50 text-emerald-600",
        confirmed_paid_fully: "bg-emerald-100 text-emerald-700",
        confirmed_no_prepayment: "bg-blue-50 text-blue-600",
        cancelled: "bg-rose-50 text-rose-500",
        completed: "bg-gray-100 text-gray-500",
        expired: "bg-gray-100 text-gray-400",
    };
    return map[status] || "bg-gray-100 text-gray-500";
};

// ─── Sub-views ────────────────────────────────────────────────────────────────

const TasksView = ({ employeeId }: { employeeId: string }) => {
    const erp = useERPStore();
    const tasks = useMemo(() => erp.tasks.filter(t => t.employee_id === employeeId), [erp.tasks, employeeId]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.length === 0 ? (
                <div className="col-span-full py-20 text-center bg-white rounded-[32px] border border-dashed border-gray-200">
                    <Briefcase size={36} className="mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">No tasks assigned yet.</p>
                    <p className="text-gray-300 text-[10px] mt-2 italic">You are all caught up!</p>
                </div>
            ) : tasks.map(task => (
                <Card key={task.id} className={`border-none shadow-sm rounded-[28px] overflow-hidden transition-all hover:shadow-lg ${task.status === "done" ? "opacity-60 grayscale" : "bg-white"}`}>
                    <div className={`h-1.5 ${task.priority === "high" ? "bg-rose-500" : task.priority === "medium" ? "bg-amber-400" : "bg-emerald-400"}`} />
                    <CardHeader className="p-7 pb-0">
                        <div className="flex justify-between items-start mb-3">
                            <Badge className={`uppercase text-[8px] tracking-widest rounded-full px-3 py-1 border-none ${task.priority === "high" ? "bg-rose-50 text-rose-600" : "bg-gray-100 text-gray-500"}`}>
                                {task.priority} Priority
                            </Badge>
                            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${task.status === "done" ? "bg-emerald-50 text-emerald-600" : task.status === "in_progress" ? "bg-blue-50 text-blue-600" : "bg-amber-50 text-amber-600"}`}>
                                {task.status.replace("_", " ")}
                            </span>
                        </div>
                        <CardTitle className="text-lg font-bold text-gray-900 leading-snug">{task.title}</CardTitle>
                        <CardDescription className="text-gray-400 text-xs mt-2 leading-relaxed">{task.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-7 space-y-4">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-4 py-3 rounded-2xl">
                            <span>Deadline</span>
                            <span className="text-gray-800">{task.due_date ? new Date(task.due_date).toLocaleDateString() : "No deadline"}</span>
                        </div>
                        <div className="flex gap-2">
                            {task.status !== "done" ? (
                                <>
                                    <Button
                                        onClick={async () => {
                                            await erp.updateTaskStatus(task.id, "done");
                                            toast.success("Task completed!");
                                        }}
                                        className="flex-1 bg-primary text-white h-11 rounded-2xl font-bold text-xs shadow-lg shadow-primary/20"
                                    >
                                        <CheckCircle2 size={14} className="mr-2" /> Mark Done
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={async () => {
                                            const newStatus = task.status === "in_progress" ? "todo" : "in_progress";
                                            await erp.updateTaskStatus(task.id, newStatus);
                                            toast.success(`Task status: ${newStatus.replace("_", " ")}`);
                                        }}
                                        className="h-11 w-11 rounded-2xl bg-gray-50 text-gray-500 hover:bg-gray-100"
                                    >
                                        {task.status === "in_progress" ? <Clock size={15} /> : <AlertCircle size={15} />}
                                    </Button>
                                </>
                            ) : (
                                <Button disabled className="w-full bg-emerald-50 text-emerald-600 h-11 rounded-2xl font-bold text-xs border border-emerald-100">
                                    <CheckCircle size={14} className="mr-2" /> Task Completed
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

const ReservationsView = () => {
    const erp = useERPStore();
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("open");
    const [payDialogOpen, setPayDialogOpen] = useState(false);
    const [payDialogMode, setPayDialogMode] = useState<PaymentDialogMode>("partial");
    const [payTarget, setPayTarget] = useState<ReservationPaymentTarget | null>(null);

    const OPEN = ["pending", "reserved", "confirmed_prepaid", "confirmed_paid_fully", "confirmed_no_prepayment"];

    const dueOf = (res: (typeof erp.reservations)[0]) => {
        const variant = erp.variants.find((v) => v.id === res.product_variant_id);
        const product = erp.products.find((p) => p.id === (variant?.product_id || res.product_variant_id));
        return Math.max(0, reservationPrice(variant, product) - Number(res.prepayment_amount || 0));
    };

    const filterOptions = useMemo(() => {
        const all = erp.reservations;
        const count = (pred: (r: (typeof all)[0]) => boolean) => all.filter(pred).length;
        return [
            { id: "all", label: "All", count: all.length },
            { id: "open", label: "Open", count: count((r) => OPEN.includes(r.status)) },
            { id: "pending", label: "Pending", count: count((r) => r.status === "pending" || r.status === "reserved") },
            { id: "prepaid", label: "Prepaid", count: count((r) => r.status === "confirmed_prepaid" || r.status === "confirmed_paid_fully") },
            { id: "unpaid", label: "Balance due", count: count((r) => OPEN.includes(r.status) && dueOf(r) > 0) },
            { id: "completed", label: "Completed", count: count((r) => r.status === "completed") },
            { id: "cancelled", label: "Cancelled", count: count((r) => r.status === "cancelled" || r.status === "expired") },
        ];
    }, [erp.reservations, erp.variants, erp.products]);

    const filtered = useMemo(() => {
        let list = erp.reservations.slice().reverse();
        if (search) {
            list = list.filter(
                (r) =>
                    r.customer_name.toLowerCase().includes(search.toLowerCase()) ||
                    r.customer_phone.includes(search)
            );
        }
        switch (statusFilter) {
            case "open":
                return list.filter((r) => OPEN.includes(r.status));
            case "pending":
                return list.filter((r) => r.status === "pending" || r.status === "reserved");
            case "prepaid":
                return list.filter((r) => r.status === "confirmed_prepaid" || r.status === "confirmed_paid_fully");
            case "unpaid":
                return list.filter((r) => OPEN.includes(r.status) && dueOf(r) > 0);
            case "completed":
                return list.filter((r) => r.status === "completed");
            case "cancelled":
                return list.filter((r) => r.status === "cancelled" || r.status === "expired");
            default:
                return list;
        }
    }, [erp.reservations, erp.variants, erp.products, search, statusFilter]);

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                <div className="relative w-full max-w-sm">
                    <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                    <input
                        placeholder="Search by name or phone..."
                        value={search} onChange={e => setSearch(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                </div>
            </div>

            <ListFilterBar options={filterOptions} value={statusFilter} onChange={setStatusFilter} />

            <Card className="border-none shadow-sm rounded-[28px] overflow-hidden bg-white">
                <Table>
                    <TableHeader className="bg-gray-50/70">
                        <TableRow className="border-none">
                            <TableHead className="pl-8 h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Customer</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Product</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Date</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Status</TableHead>
                            <TableHead className="pr-8 h-14 text-right text-[10px] uppercase font-bold text-gray-400 tracking-widest">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.map(res => {
                            const variant = erp.variants.find(v => v.id === res.product_variant_id);
                            const product = erp.products.find(p => p.id === (variant?.product_id || res.product_variant_id));
                            const price = reservationPrice(variant, product);
                            const paid = Number(res.prepayment_amount || 0);
                            const due = Math.max(0, price - paid);
                            const isOpen = ['pending', 'reserved', 'confirmed_prepaid', 'confirmed_paid_fully', 'confirmed_no_prepayment'].includes(res.status);

                            const openPayment = (mode: PaymentDialogMode) => {
                                setPayTarget({
                                    id: res.id,
                                    customerName: res.customer_name,
                                    productName: product?.name || "Unknown",
                                    variantLabel: variant ? `${variant.size} / ${variant.color}` : undefined,
                                    sellingPrice: price,
                                    alreadyPaid: paid,
                                    existingProof: res.payment_proof,
                                });
                                setPayDialogMode(mode);
                                setPayDialogOpen(true);
                            };

                            return (
                                <TableRow key={res.id} className="border-gray-50 h-20 hover:bg-gray-50/40">
                                    <TableCell className="pl-8">
                                        <p className="text-sm font-bold text-gray-900">{res.customer_name}</p>
                                        <p className="text-[10px] text-gray-400">{res.customer_phone}</p>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                                                <img src={mediaUrl(product?.images?.[0] || "/placeholder.svg")} className="h-full w-full object-cover" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-800">{product?.name || "Unknown"}</p>
                                                <p className="text-[10px] text-primary font-bold uppercase tracking-widest">
                                                    {variant ? `${variant.size} / ${variant.color}` : "—"}
                                                </p>
                                                <p className="text-[10px] text-gray-500 mt-0.5">
                                                    ${price.toFixed(2)} · Paid ${paid.toFixed(2)} ·{" "}
                                                    <span className={due > 0 ? "text-amber-600 font-bold" : "text-emerald-600 font-bold"}>
                                                        Due ${due.toFixed(2)}
                                                    </span>
                                                </p>
                                                {res.payment_proof && (
                                                    <a href={mediaUrl(res.payment_proof)} target="_blank" rel="noreferrer" className="text-[9px] text-blue-500 underline">
                                                        View payment proof
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs font-medium text-gray-500">
                                        {new Date(res.created_at).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={`uppercase text-[8px] tracking-widest rounded-full px-3 py-1 border-none ${statusBadge(res.status)}`}>
                                            {res.status.replace(/_/g, " ")}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="pr-8 text-right">
                                        {isOpen ? (
                                            <div className="flex justify-end gap-1.5 flex-wrap">
                                                {res.status === 'pending' && (
                                                    <Button size="sm"
                                                        className="h-9 px-3 rounded-xl bg-primary text-white font-bold text-[9px] uppercase"
                                                        onClick={async () => {
                                                            try {
                                                                await erp.updateReservationStatus(res.id, "reserved");
                                                                toast.success("Item tagged as RESERVED");
                                                            } catch (e: any) {
                                                                toast.error(e.message || "Failed");
                                                            }
                                                        }}>
                                                        <Tag size={13} className="mr-1" /> Reserve
                                                    </Button>
                                                )}
                                                {due > 0 && (
                                                    <Button size="sm"
                                                        className="h-9 px-3 rounded-xl bg-emerald-400 text-white font-bold text-[9px] uppercase"
                                                        onClick={() => openPayment("partial")}>
                                                        <Wallet size={13} className="mr-1" /> Record Payment
                                                    </Button>
                                                )}
                                                <Button size="sm"
                                                    className="h-9 px-3 rounded-xl bg-emerald-600 text-white font-bold text-[9px] uppercase"
                                                    onClick={() => openPayment("settle")}>
                                                    <CheckCircle2 size={13} className="mr-1" />
                                                    {due > 0 ? `Pay Remaining $${due.toFixed(0)}` : "Close Sale"}
                                                </Button>
                                                <Button size="sm" variant="outline"
                                                    className="h-9 px-3 rounded-xl border-rose-200 text-rose-500 hover:bg-rose-50 font-bold text-[9px] uppercase"
                                                    onClick={async () => {
                                                        if (confirm("Cancel this reservation?")) {
                                                            try {
                                                                await erp.updateReservationStatus(res.id, "cancelled");
                                                                toast.success("Reservation cancelled — stock released");
                                                            } catch (e: any) {
                                                                toast.error(e.message || "Cancel failed");
                                                            }
                                                        }
                                                    }}>
                                                    <XCircle size={13} className="mr-1" /> Cancel
                                                </Button>
                                            </div>
                                        ) : (
                                            <span className="text-[10px] text-gray-300 font-black uppercase italic">
                                                {res.status === 'completed' ? 'Sold' : 'Actioned'}
                                            </span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                        {filtered.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="py-16 text-center text-gray-300 italic text-sm">
                                    No reservations match this filter.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>

            <ReservationPaymentDialog
                open={payDialogOpen}
                onOpenChange={setPayDialogOpen}
                reservation={payTarget}
                mode={payDialogMode}
                onSubmit={async ({ amount, method, proof, finalize }) => {
                    if (amount > 0) {
                        await erp.recordPrepayment(payTarget!.id, amount, method, proof);
                    }
                    if (finalize) {
                        await erp.updateReservationStatus(payTarget!.id, "completed");
                        toast.success(
                            amount > 0
                                ? `Collected $${amount.toFixed(2)} — sale closed`
                                : "Sale finalized"
                        );
                    } else {
                        toast.success(`Payment of $${amount.toFixed(2)} recorded`);
                    }
                    await erp.fetchERPState();
                }}
            />
        </div>
    );
};

const StockView = () => {
    const erp = useERPStore();
    const [search, setSearch] = useState("");

    const items = useMemo(() => {
        return erp.products
            .map(product => {
                const variants = erp.variants.filter(v => v.product_id === product.id);
                const batches = erp.batches.filter(b => variants.some(v => v.id === b.product_variant_id));
                const totalPhysical = batches.reduce((s, b) => s + b.quantity_remaining, 0);
                const totalReserved = batches.reduce((s, b) => s + (b.quantity_reserved || 0), 0);
                const totalAvailable = totalPhysical - totalReserved;
                return { product, variants, totalPhysical, totalReserved, totalAvailable };
            })
            .filter(item =>
                !search || item.product.name.toLowerCase().includes(search.toLowerCase())
            );
    }, [erp.products, erp.variants, erp.batches, search]);

    return (
        <div className="space-y-4">
            {/* Search */}
            <div className="relative w-full max-w-sm">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                    placeholder="Search products..."
                    value={search} onChange={e => setSearch(e.target.value)}
                    className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 bg-white text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: "Total Products", value: erp.products.length, color: "text-gray-800" },
                    { label: "Low Stock Items", value: items.filter(i => i.totalAvailable > 0 && i.totalAvailable < 5).length, color: "text-amber-600" },
                    { label: "Out of Stock", value: items.filter(i => i.totalAvailable === 0).length, color: "text-rose-500" },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 text-center">
                        <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Stock Table */}
            <Card className="border-none shadow-sm rounded-[28px] overflow-hidden bg-white">
                <Table>
                    <TableHeader className="bg-gray-50/70">
                        <TableRow className="border-none">
                            <TableHead className="pl-8 h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Product</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Variants</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Physical</TableHead>
                            <TableHead className="h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Reserved</TableHead>
                            <TableHead className="pr-8 h-14 text-[10px] uppercase font-bold text-gray-400 tracking-widest">Available</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="py-16 text-center text-gray-300 italic">No products found.</TableCell></TableRow>
                        ) : items.map(({ product, variants, totalPhysical, totalReserved, totalAvailable }) => (
                            <TableRow key={product.id} className="border-gray-50 hover:bg-gray-50/40 h-20">
                                <TableCell className="pl-8">
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                                            <img src={product.images?.[0] || "/placeholder.svg"} className="h-full w-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{product.name}</p>
                                            <p className="text-[10px] text-gray-400">{product.category_id}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                        {variants.slice(0, 4).map(v => (
                                            <span key={v.id} className="text-[9px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">{v.size}</span>
                                        ))}
                                        {variants.length > 4 && <span className="text-[9px] text-gray-400 font-bold">+{variants.length - 4}</span>}
                                    </div>
                                </TableCell>
                                <TableCell className="text-sm font-bold text-gray-700">{totalPhysical}</TableCell>
                                <TableCell>
                                    <span className={`text-sm font-bold ${totalReserved > 0 ? "text-amber-600" : "text-gray-300"}`}>{totalReserved}</span>
                                </TableCell>
                                <TableCell className="pr-8">
                                    <span className={`inline-flex items-center gap-1.5 text-sm font-black px-3 py-1 rounded-full ${totalAvailable === 0 ? "bg-rose-50 text-rose-500" :
                                        totalAvailable < 5 ? "bg-amber-50 text-amber-600" :
                                            "bg-emerald-50 text-emerald-600"
                                        }`}>
                                        {totalAvailable === 0 ? <XCircle size={11} /> : <CheckCircle size={11} />}
                                        {totalAvailable}
                                    </span>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
};

// ─── Main Portal ──────────────────────────────────────────────────────────────
const EmployeeDashboard = () => {
    const erp = useERPStore();
    const auth = useAuthStore();
    const [activeTab, setActiveTab] = useState<string>("tasks");
    const [loginBusy, setLoginBusy] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try {
            return localStorage.getItem("staff-sidebar-collapsed") === "1";
        } catch {
            return false;
        }
    });

    const toggleSidebar = () => {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem("staff-sidebar-collapsed", next ? "1" : "0");
            } catch { /* ignore */ }
            return next;
        });
    };

    React.useEffect(() => {
        erp.fetchERPState();
    }, []);

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const username = fd.get("username") as string;
        const password = fd.get("password") as string;

        setLoginBusy(true);
        try {
            const success = await erp.login(username, password);
            if (!success) {
                toast.error("Invalid Staff ID or Secret Key. Please contact administrator.");
                return;
            }

            const staff = useERPStore.getState().currentUser;
            const department = (staff as any)?.department as EmployeeDepartment | undefined;
            if (department && DEPT_TABS[department]?.[0]) {
                setActiveTab(DEPT_TABS[department][0]);
            }
            toast.success(`Welcome back, ${staff?.name || "there"}`);
        } finally {
            setLoginBusy(false);
        }
    };

    const currentEmployee = erp.currentUser;
    const selectedEmployeeId = currentEmployee?.id;

    const pendingReservations = useMemo(() =>
        erp.reservations.filter(r => r.status === "pending"), [erp.reservations]);

    const myTasks = useMemo(() =>
        erp.tasks.filter(t => t.employee_id === selectedEmployeeId), [erp.tasks, selectedEmployeeId]);

    if (!erp.currentUser) {
        return (
            <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6">
                <div className="max-w-md w-full">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-[#111214] rounded-[32px] mb-6 shadow-2xl shadow-black/10">
                            <Shield size={32} className="text-primary" />
                        </div>
                        <h1 className="text-3xl font-display font-light text-gray-900 uppercase tracking-[0.2em] leading-tight">Staff Portal</h1>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-2">Rinas Closet · Secure Access</p>
                    </div>

                    <Card className="border-none shadow-2xl rounded-[32px] overflow-hidden bg-white p-8">
                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Username</label>
                                <input
                                    name="username"
                                    required
                                    className="w-full h-14 px-5 rounded-2xl bg-gray-50 border border-gray-100 focus:outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold"
                                    placeholder="your.name"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Password</label>
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    className="w-full h-14 px-5 rounded-2xl bg-gray-50 border border-gray-100 focus:outline-none focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold"
                                    placeholder="••••••••"
                                />
                            </div>
                            <Button type="submit" disabled={loginBusy} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60">
                                {loginBusy ? "Signing in…" : "Authenticate Profile"}
                            </Button>
                        </form>
                    </Card>

                    <div className="mt-12 text-center">
                        <Link to="/" className="text-[10px] uppercase font-black text-gray-300 tracking-widest hover:text-primary transition-colors flex items-center justify-center gap-2">
                            <ChevronRight size={12} className="rotate-180" /> Back to Boutique
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const department: EmployeeDepartment = currentEmployee?.department ?? "sales";
    const allowedTabs = DEPT_TABS[department];
    const deptConfig = DEPT_CONFIG[department];



    // ── Dashboard ─────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-[#F8F7F4] flex overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`${sidebarCollapsed ? "w-[72px]" : "w-72"} bg-[#111214] text-white flex flex-col sticky top-0 h-screen shrink-0 transition-[width] duration-300 ease-in-out`}
            >
                <div className={`border-b border-white/5 ${sidebarCollapsed ? "p-4" : "p-8"}`}>
                    {sidebarCollapsed ? (
                        <p className="text-center text-primary font-display text-sm tracking-widest">RC</p>
                    ) : (
                        <>
                            <h2 className="text-lg font-display font-light uppercase tracking-[0.3em] text-white leading-none">Rinas Closet</h2>
                            <p className="text-[8px] font-bold text-primary uppercase tracking-[0.4em] mt-1.5">Staff Portal</p>
                        </>
                    )}
                </div>

                {/* Dept badge */}
                <div className={`${sidebarCollapsed ? "mx-2 mt-3 mb-1" : "mx-4 mt-4 mb-2"}`}>
                    <div
                        title={`${deptConfig.label} Department`}
                        className={`flex items-center ${deptConfig.color} text-white text-[9px] font-black uppercase tracking-widest rounded-xl ${
                            sidebarCollapsed ? "justify-center px-2 py-2.5" : "gap-2 px-4 py-2.5"
                        }`}
                    >
                        {deptConfig.icon}
                        {!sidebarCollapsed && <> {deptConfig.label} Department</>}
                    </div>
                    {!sidebarCollapsed && (
                        <p className="text-white/25 text-[9px] mt-2 px-1 leading-relaxed">{deptConfig.description}</p>
                    )}
                </div>

                {/* Nav tabs */}
                <nav className={`flex-1 mt-4 space-y-1 ${sidebarCollapsed ? "px-2" : "px-4"}`}>
                    {allowedTabs.map(tabId => {
                        const tab = TAB_CONFIG[tabId];
                        const isActive = activeTab === tabId;
                        const badge = tabId === "reservations" ? pendingReservations.length : tabId === "tasks" ? myTasks.filter(t => t.status !== "done").length : 0;
                        return (
                            <button
                                key={tabId}
                                type="button"
                                title={tab.label}
                                onClick={() => setActiveTab(tabId)}
                                className={`relative w-full flex items-center rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all ${
                                    sidebarCollapsed ? "justify-center px-0 py-3.5" : "gap-3 px-4 py-3.5"
                                } ${isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-white/40 hover:text-white hover:bg-white/5"}`}
                            >
                                {tab.icon}
                                {!sidebarCollapsed && (
                                    <>
                                        {tab.label}
                                        {badge > 0 && (
                                            <span className={`ml-auto h-5 w-5 flex items-center justify-center rounded-full text-[9px] font-black ${tabId === "reservations" ? "bg-rose-500 text-white" : "bg-white/10 text-white"}`}>
                                                {badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {sidebarCollapsed && badge > 0 && (
                                    <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 rounded-full bg-rose-500 text-[8px] font-black flex items-center justify-center">
                                        {badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Employee card + sign out */}
                <div className={`border-t border-white/5 space-y-2 ${sidebarCollapsed ? "p-2" : "p-5"}`}>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={`w-full flex items-center rounded-xl text-white/30 hover:text-white hover:bg-white/5 text-[9px] font-black uppercase tracking-widest h-9 transition-colors ${
                            sidebarCollapsed ? "justify-center" : "justify-start px-3 gap-2"
                        }`}
                    >
                        {sidebarCollapsed ? <PanelLeft size={14} /> : <PanelLeftClose size={14} />}
                        {!sidebarCollapsed && <span>Collapse menu</span>}
                    </button>
                    {!sidebarCollapsed ? (
                        <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl mb-1">
                            <div className="h-9 w-9 bg-primary/20 rounded-full flex items-center justify-center font-black text-primary text-xs uppercase shrink-0">
                                {currentEmployee?.name.split(" ").map(n => n[0]).join("")}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-white leading-none truncate">{currentEmployee?.name}</p>
                                <p className="text-[9px] text-white/30 font-bold uppercase tracking-tighter mt-0.5 truncate">{currentEmployee?.role}</p>
                            </div>
                        </div>
                    ) : (
                        <div
                            title={currentEmployee?.name}
                            className="h-9 w-9 mx-auto bg-primary/20 rounded-full flex items-center justify-center font-black text-primary text-xs uppercase"
                        >
                            {currentEmployee?.name.split(" ").map(n => n[0]).join("")}
                        </div>
                    )}
                    <Button
                        variant="ghost"
                        onClick={() => erp.logout()}
                        title="Sign Out"
                        className={`w-full text-white/30 hover:text-rose-400 hover:bg-rose-400/10 rounded-xl uppercase text-[9px] font-black tracking-widest h-9 ${
                            sidebarCollapsed ? "justify-center px-0" : "justify-start"
                        }`}
                    >
                        <LogOut size={14} className={sidebarCollapsed ? "" : "mr-2"} />
                        {!sidebarCollapsed && "Sign Out"}
                    </Button>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 overflow-y-auto min-w-0">
                <header className="sticky top-0 z-10 bg-[#F8F7F4]/80 backdrop-blur-sm border-b border-gray-200 px-4 sm:px-10 py-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                            className="h-9 w-9 rounded-xl border border-black/5 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 shrink-0"
                        >
                            {sidebarCollapsed ? <PanelLeft size={16} /> : <PanelLeftClose size={16} />}
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-2xl font-display font-light uppercase tracking-tight text-gray-900 truncate">
                                {TAB_CONFIG[activeTab]?.label}
                            </h1>
                            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-1">
                                {activeTab === "tasks" ? `Assigned to ${currentEmployee?.name}` :
                                    activeTab === "reservations" ? `${pendingReservations.length} pending` :
                                        `${erp.products.length} total products`}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                        <NotificationBell enabled={!!erp.currentUser} />
                        <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-gray-100 shadow-sm">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Shift Active</span>
                        </div>
                    </div>
                </header>

                <div className="p-10">
                    {activeTab === "tasks" && <TasksView employeeId={selectedEmployeeId} />}
                    {activeTab === "reservations" && <ReservationsView />}
                    {activeTab === "stock" && <StockView />}
                </div>
            </main>
        </div>
    );
};

export default EmployeeDashboard;
