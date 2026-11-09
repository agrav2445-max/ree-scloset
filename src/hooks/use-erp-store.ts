import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
    ERPProduct, ProductVariant, InventoryBatch, InventoryTransaction,
    Order, OrderItem, OrderItemBatch, Invoice, Payment,
    JournalEntry, CostMethod, TransactionType, Employee,
    Category, Brand, Reservation, EmployeeTask, ReservationStatus,
    ERPLocation, ERPLocationType
} from "../types/erp";

export interface ERPLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    entity: string;
    entity_id: string;
    details: string;
}

interface ERPState {
    products: ERPProduct[];
    variants: ProductVariant[];
    batches: InventoryBatch[];
    transactions: InventoryTransaction[];
    orders: Order[];
    orderItems: OrderItem[];
    orderItemBatches: OrderItemBatch[];
    invoices: Invoice[];
    payments: Payment[];
    journalEntries: JournalEntry[];
    employees: Employee[];
    categories: Category[];
    brands: Brand[];
    logs: ERPLog[];
    costMethod: CostMethod;
    isPeriodLocked: boolean;
    reservations: Reservation[];
    tasks: EmployeeTask[];
    currentUser: Employee | null;
    token: string | null;
    locations: ERPLocation[];
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
    addLocation: (location: ERPLocation) => Promise<void>;
    updateLocation: (id: string, location: Partial<ERPLocation>) => void;
    deleteLocation: (id: string) => void;
            transferStock: (params: {
        variantId: string;
        fromLocationId: string;
        toLocationId: string;
        quantity: number;
        reason?: string;
    }) => Promise<void>;

    // Core Actions
    addProduct: (product: ERPProduct) => Promise<void>;
    updateProduct: (id: string, product: Partial<ERPProduct>) => Promise<void>;
    deleteProduct: (id: string) => Promise<void>;
    addVariant: (variant: ProductVariant) => Promise<void>;
    updateVariant: (id: string, variant: Partial<ProductVariant>) => Promise<void>;
    addCategory: (category: Category) => Promise<void>;
    addBrand: (brand: Brand) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    deleteBrand: (id: string) => Promise<void>;
    addBatch: (batch: Omit<InventoryBatch, 'id'>) => Promise<void>;
    setCostMethod: (method: CostMethod) => void;

    // Modified Actions for Financial Integrity
            voidBatch: (id: string, reason: string) => Promise<void>;
    updateBatch: (id: string, batch: Partial<InventoryBatch>) => void;
    addEmployee: (employee: Employee) => Promise<void>;
    updateEmployee: (id: string, employee: Partial<Employee>) => Promise<void>;
    deleteEmployee: (id: string) => Promise<void>;
    lockPeriod: () => void;
    unlockPeriod: () => void;

    // Transactional Business Logic
    processSale: (customerId: string, items: { variantId: string, quantity: number, price: number }[]) => Promise<string | null>;
    processPayment: (invoiceId: string, amount: number, method: string) => Promise<void>;
    processReturn: (orderId: string, items: { orderItemId: string, quantity: number }[]) => void;
    processRefund: (returnId: string, amount: number, method: string) => void;

    // Reservation & Staff Actions
    requestReservation: (reservation: Omit<Reservation, 'id' | 'status' | 'created_at'>) => Promise<void>;
    updateReservationStatus: (id: string, status: ReservationStatus, prepayment?: number) => Promise<void>;
    recordPrepayment: (id: string, amount: number, method: string, paymentProof?: string) => Promise<void>;
    addTask: (task: Omit<EmployeeTask, 'id' | 'created_at'>) => Promise<void>;
    updateTaskStatus: (id: string, status: EmployeeTask['status']) => Promise<void>;

    // Stock Adjustment (Damage / Loss / Correction / Return)
    adjustStock: (params: {
        batchId: string;
        type: 'damage' | 'loss' | 'found' | 'correction';
        quantity: number;   // positive = add, negative = remove
        reason: string;
    }) => Promise<void>;

    // Helpers — all money figures come from the double-entry journal unless noted
    getAccountBalance: (accountName: string) => number;
    getInventoryValue: () => number;
    getTotalRevenue: () => number;
    getCashReceived: () => number;
    getDepositsHeld: () => number;
    getReceivables: () => number;
    getTotalCOGS: () => number;
    getGrossProfit: () => number;
    getNetProfit: () => number;
    addLog: (action: string, entity: string, id: string, details: string) => void;
    fetchERPState: () => Promise<void>;
}

import { api } from "../lib/api";
import { mediaUrl } from "../lib/media";

const n = (value: unknown, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeProduct = (p: any): ERPProduct => ({
    ...p,
    selling_price: n(p.selling_price),
    images: Array.isArray(p.images) ? p.images.map((img: string) => mediaUrl(img)) : [],
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    colors: Array.isArray(p.colors) ? p.colors : [],
    is_active: p.is_active !== false,
    created_at: typeof p.created_at === 'string' ? p.created_at : new Date(p.created_at).toISOString(),
});

const normalizeVariant = (v: any): ProductVariant => ({
    ...v,
    selling_price: v.selling_price == null ? undefined : n(v.selling_price),
    created_at: typeof v.created_at === 'string' ? v.created_at : new Date(v.created_at).toISOString(),
});

const normalizeBatch = (b: any): InventoryBatch => ({
    ...b,
    quantity_remaining: n(b.quantity_remaining),
    quantity_reserved: n(b.quantity_reserved),
    unit_cost: n(b.unit_cost),
    purchase_date: typeof b.purchase_date === 'string' ? b.purchase_date : new Date(b.purchase_date).toISOString(),
});

export const useERPStore = create<ERPState>()(
    persist(
        (set, get) => ({
            products: [],
            variants: [],
            batches: [],
            transactions: [],
            orders: [],
            orderItems: [],
            orderItemBatches: [],
            invoices: [],
            payments: [],
            journalEntries: [],
            employees: [],
            logs: [],
            isPeriodLocked: false,
            reservations: [],
            tasks: [],
            categories: [], // Loaded from backend
            brands: [],     // Loaded from backend
            costMethod: 'FIFO',
            currentUser: null,
            token: null,
            locations: [],  // Loaded from backend

            fetchERPState: async () => {
                const applyCatalog = (catalog: any) => {
                    set({
                        products: (catalog.products || []).map(normalizeProduct),
                        variants: (catalog.variants || []).map(normalizeVariant),
                        batches: (catalog.batches || []).map(normalizeBatch),
                        categories: catalog.categories || [],
                        brands: catalog.brands || [],
                    });
                };

                const applyFullState = (state: any) => {
                    const orders = (state.orders || []).map((o: any) => ({
                        ...o,
                        total_amount: n(o.total_amount),
                        created_at: typeof o.created_at === 'string' ? o.created_at : new Date(o.created_at).toISOString(),
                    }));
                    const orderItems: OrderItem[] = [];
                    const orderItemBatches: OrderItemBatch[] = [];

                    (state.orders || []).forEach((o: any) => {
                        (o.items || []).forEach((item: any) => {
                            orderItems.push({
                                id: item.id,
                                order_id: item.order_id || o.id,
                                product_variant_id: item.product_variant_id,
                                quantity: n(item.quantity),
                                price_at_time: n(item.price_at_time),
                                cost_at_time: n(item.cost_at_time),
                            });
                            (item.batches || []).forEach((ob: any) => {
                                orderItemBatches.push({
                                    id: ob.id,
                                    order_item_id: ob.order_item_id || item.id,
                                    batch_id: ob.batch_id,
                                    quantity: n(ob.quantity),
                                    cost_at_time: n(ob.cost_at_time),
                                });
                            });
                        });
                    });

                    set({
                        products: (state.products || []).map(normalizeProduct),
                        variants: (state.variants || []).map(normalizeVariant),
                        batches: (state.batches || []).map(normalizeBatch),
                        transactions: state.transactions || [],
                        categories: state.categories || [],
                        brands: state.brands || [],
                        locations: state.locations || [],
                        reservations: (state.reservations || []).map((r: any) => ({
                            ...r,
                            prepayment_amount: r.prepayment_amount == null ? undefined : n(r.prepayment_amount),
                            payment_proof: r.payment_proof ? mediaUrl(r.payment_proof) : undefined,
                            created_at: typeof r.created_at === 'string' ? r.created_at : new Date(r.created_at).toISOString(),
                        })),
                        journalEntries: (state.journalEntries || []).map((je: any) => ({
                            ...je,
                            date: typeof je.date === 'string' ? je.date : new Date(je.date).toISOString(),
                            items: (je.items || []).map((item: any) => ({
                                ...item,
                                debit: n(item.debit),
                                credit: n(item.credit),
                            })),
                        })),
                        employees: (state.employees || []).map((e: any) => ({
                            ...e,
                            salary: n(e.salary),
                            password: undefined,
                        })),
                        orders,
                        orderItems,
                        orderItemBatches,
                        invoices: (state.invoices || []).map((inv: any) => ({
                            ...inv,
                            total_amount: n(inv.total_amount),
                            paid_amount: n(inv.paid_amount),
                        })),
                        payments: (state.payments || []).map((p: any) => ({
                            ...p,
                            amount: n(p.amount),
                        })),
                        tasks: state.tasks || []
                    });
                };

                const hasToken = !!(
                    get().token ||
                    localStorage.getItem('chic-closet-token')
                );

                try {
                    if (hasToken) {
                        const state = await api.get('/erp/state');
                        applyFullState(state);
                        console.log("ERP State synced with database");
                        return;
                    }

                    const catalog = await api.get('/catalog');
                    applyCatalog(catalog);
                    console.log("Public catalog synced");
                } catch (error) {
                    console.error("Primary sync failed, falling back to public catalog:", error);
                    try {
                        const catalog = await api.get('/catalog');
                        applyCatalog(catalog);
                    } catch (fallbackError) {
                        console.error("Failed to sync catalog:", fallbackError);
                    }
                }
            },

            login: async (username, password) => {
                try {
                    const response = await api.post('/auth/staff-login', { username: String(username).trim(), password });
                    if (response.token) {
                        set({
                            token: response.token,
                            currentUser: response.user
                        });
                        get().addLog("LOGIN", "Auth", response.user.id, `User ${response.user.name} logged in`);
                        // Sync in background so the portal opens immediately
                        get().fetchERPState();
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error("Login failed:", error);
                    return false;
                }
            },

            logout: () => {
                const user = get().currentUser;
                if (user) get().addLog("LOGOUT", "Auth", user.id, `User ${user.name} logged out`);
                set({ currentUser: null, token: null });
                // Drop privileged data; reload public catalog
                get().fetchERPState();
            },

            addLog: (action, entity, id, details) => set((state) => ({
                logs: [{
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    user: state.currentUser?.name || "Admin",
                    action,
                    entity,
                    entity_id: id,
                    details
                }, ...state.logs].slice(0, 500)
            })),

            addLocation: async (location) => {
                try {
                    await api.post('/locations', location);
                    await get().fetchERPState();
                    get().addLog("CREATE", "Location", location.id, `Added location: ${location.name}`);
                } catch (e: any) {
                    console.error("Failed to add location:", e);
                    throw e;
                }
            },
            updateLocation: (id, loc) => set(state => ({
                locations: state.locations.map(l => l.id === id ? { ...l, ...loc } : l)
            })),
            deleteLocation: (id) => set(state => ({
                locations: state.locations.filter(l => l.id !== id)
            })),

            transferStock: async ({ variantId, fromLocationId, toLocationId, quantity, reason = "Internal Transfer" }) => {
                try {
                    await api.post('/transfer-stock', { variantId, fromLocationId, toLocationId, quantity, reason });
                    await get().fetchERPState();
                    get().addLog("TRANSFER", "Stock", variantId, `Moved ${quantity} units from ${fromLocationId} to ${toLocationId}`);
                } catch (e: any) {
                    console.error("Transfer failed:", e);
                    throw e;
                }
            },

            addProduct: async (product) => {
                try {
                    await api.post('/products', product);
                    await get().fetchERPState();
                    get().addLog("CREATE", "Product", product.id, `Added product: ${product.name}`);
                } catch (e: any) {
                    console.error("Failed to add product:", e);
                    throw e;
                }
            },

            updateProduct: async (id, data) => {
                try {
                    await api.patch(`/products/${id}`, data);

                    // Refresh full state
                    await get().fetchERPState();

                    get().addLog("UPDATE", "Product", id, `Updated product details`);
                } catch (e: any) {
                    console.error("Failed to update product:", e);
                    throw e;
                }
            },

            deleteProduct: async (id) => {
                try {
                    await api.delete(`/products/${id}`);
                    await get().fetchERPState();
                    get().addLog("DELETE", "Product", id, `Removed product from system`);
                } catch (e: any) {
                    console.error("Failed to delete product:", e);
                    throw e;
                }
            },

            addVariant: async (variant) => {
                try {
                    await api.post('/variants', variant);
                    await get().fetchERPState();
                } catch (e: any) {
                    console.error("Failed to add variant:", e);
                    throw e;
                }
            },

            updateVariant: async (id, data) => {
                try {
                    await api.patch(`/variants/${id}`, data);
                    await get().fetchERPState();
                } catch (e: any) {
                    console.error("Failed to update variant:", e);
                }
            },

            addCategory: async (category) => {
                try {
                    await api.post('/categories', { name: category.name });
                    await get().fetchERPState();
                    get().addLog("CREATE", "Category", category.id, `Added category: ${category.name}`);
                } catch (e: any) {
                    console.error("Failed to add category:", e);
                    throw e;
                }
            },

            addBrand: async (brand) => {
                try {
                    await api.post('/brands', { name: brand.name });
                    await get().fetchERPState();
                    get().addLog("CREATE", "Brand", brand.id, `Added brand: ${brand.name}`);
                } catch (e: any) {
                    console.error("Failed to add brand:", e);
                    throw e;
                }
            },

            deleteCategory: async (id) => {
                try {
                    await api.delete(`/categories/${id}`);
                    await get().fetchERPState();
                    get().addLog("DELETE", "Category", id, `Removed category`);
                } catch (e: any) {
                    console.error("Failed to delete category:", e);
                    throw e;
                }
            },

            deleteBrand: async (id) => {
                try {
                    await api.delete(`/brands/${id}`);
                    await get().fetchERPState();
                    get().addLog("DELETE", "Brand", id, `Removed brand`);
                } catch (e: any) {
                    console.error("Failed to delete brand:", e);
                    throw e;
                }
            },

            addBatch: async (batch) => {
                if (!batch.location_id) {
                    throw new Error("Please select a warehouse / store location");
                }
                try {
                    await api.post('/batches', {
                        ...batch,
                        location_id: batch.location_id,
                        unit_cost: Number(batch.unit_cost)
                    });

                    await get().fetchERPState();

                    get().addLog("STOCK", "Batch", "NEW", `Added stock to ${batch.location_id}: ${batch.quantity_remaining} units`);
                } catch (e: any) {
                    console.error("Batch creation failed:", e);
                    throw e;
                }
            },

            setCostMethod: (method) => {
                set({ costMethod: method });
                get().addLog("CONFIG", "System", "CostMethod", `Costing method set to ${method}`);
            },

            addEmployee: async (employee) => {
                try {
                    await api.post('/employees', employee);
                    await get().fetchERPState();
                    get().addLog("HIRE", "Employee", employee.id, `Hired: ${employee.name}`);
                } catch (e: any) {
                    console.error("Failed to add employee:", e);
                    throw e;
                }
            },

            updateEmployee: async (id, data) => {
                try {
                    await api.patch(`/employees/${id}`, data);
                    await get().fetchERPState();
                } catch (e: any) {
                    console.error("Failed to update employee:", e);
                    throw e;
                }
            },

            deleteEmployee: async (id) => {
                try {
                    await api.delete(`/employees/${id}`);
                    await get().fetchERPState();
                    get().addLog("TERMINATE", "Employee", id, `Removed record`);
                } catch (e: any) {
                    console.error("Failed to delete employee:", e);
                    throw e;
                }
            },

            lockPeriod: () => {
                set({ isPeriodLocked: true });
                get().addLog("LOCK", "System", "Period", "Fiscal period locked");
            },

            unlockPeriod: () => {
                set({ isPeriodLocked: false });
                get().addLog("UNLOCK", "System", "Period", "Fiscal period unlocked");
            },

            voidBatch: async (id, reason) => {
                try {
                    await api.post('/void-batch', { batchId: id, reason });
                    await get().fetchERPState();
                    get().addLog("VOID", "Batch", id, `Voided batch. Reason: ${reason}`);
                } catch (e: any) {
                    console.error("Void batch failed:", e);
                    throw e;
                }
            },

            updateBatch: (id, data) => set((state) => ({
                batches: state.batches.map(b => b.id === id ? { ...b, ...data } : b)
            })),

            processSale: async (customerId, items) => {
                if (get().isPeriodLocked) return null;

                try {
                    const result = await api.post('/orders', {
                        customerId,
                        items,
                        costMethod: get().costMethod
                    });

                    // Refresh full state to stay in sync
                    await get().fetchERPState();

                    get().addLog("SALE", "Order", result.orderId, `Processed sale: $${result.totalOrderAmount}`);
                    return result.orderId;
                } catch (e: any) {
                    console.error("Sale transaction failed:", e);
                    return null;
                }
            },

            processPayment: async (invoiceId, amount, method) => {
                if (get().isPeriodLocked) return;
                try {
                    await api.post('/payments', { invoiceId, amount, paymentMethod: method });

                    // Refresh full state
                    await get().fetchERPState();

                    get().addLog("PAYMENT", "Invoice", invoiceId, `Recorded payment of $${amount}`);
                } catch (e: any) {
                    console.error("Payment registration failed:", e);
                    throw e;
                }
            },

            processReturn: (orderId, returnItems) => {
                if (get().isPeriodLocked) return;
                set((state) => {
                    const updatedBatches = [...state.batches];
                    const newTransactions: InventoryTransaction[] = [];
                    let totalCOGSReversal = 0;
                    let totalRevenueReversal = 0;

                    for (const ret of returnItems) {
                        const orderItem = state.orderItems.find(oi => oi.id === ret.orderItemId);
                        if (!orderItem) continue;
                        totalRevenueReversal += (ret.quantity * orderItem.price_at_time);
                        const itemBatches = state.orderItemBatches.filter(oib => oib.order_item_id === ret.orderItemId);
                        let remainingToRestore = ret.quantity;

                        for (const ib of itemBatches) {
                            if (remainingToRestore <= 0) break;
                            const restoreQty = Math.min(ib.quantity, remainingToRestore);
                            const bIdx = updatedBatches.findIndex(b => b.id === ib.batch_id);
                            if (bIdx !== -1) {
                                updatedBatches[bIdx] = { ...updatedBatches[bIdx], quantity_remaining: updatedBatches[bIdx].quantity_remaining + restoreQty };
                                totalCOGSReversal += (restoreQty * ib.cost_at_time);
                                newTransactions.push({
                                    id: crypto.randomUUID(), product_variant_id: orderItem.product_variant_id,
                                    batch_id: ib.batch_id, location_id: (updatedBatches[bIdx].location_id || "main"),
                                    type: 'RETURN', quantity: restoreQty,
                                    reference_type: 'RETURN', reference_id: orderId, created_at: new Date().toISOString()
                                });
                                remainingToRestore -= restoreQty;
                            }
                        }
                    }

                    const journalEntry: JournalEntry = {
                        id: crypto.randomUUID(), date: new Date().toISOString(),
                        description: `Return for Order ${orderId}`, reference_type: 'RETURN', reference_id: orderId,
                        items: [
                            { account_name: 'Sales Returns', debit: totalRevenueReversal, credit: 0 },
                            { account_name: 'Accounts Receivable', debit: 0, credit: totalRevenueReversal },
                            { account_name: 'Inventory', debit: totalCOGSReversal, credit: 0 },
                            { account_name: 'COGS', debit: 0, credit: totalCOGSReversal }
                        ]
                    };

                    return { batches: updatedBatches, transactions: [...state.transactions, ...newTransactions], journalEntries: [...state.journalEntries, journalEntry] };
                });
                get().addLog("RETURN", "Order", orderId, "Processed customer return items");
            },

            processRefund: (returnId, amount, method) => {
                const journalEntry: JournalEntry = {
                    id: crypto.randomUUID(), date: new Date().toISOString(), description: `Refund for Return ${returnId}`, reference_type: 'REFUND', reference_id: returnId,
                    items: [
                        { account_name: 'Accounts Receivable', debit: amount, credit: 0 },
                        { account_name: 'Cash', debit: 0, credit: amount }
                    ]
                };
                set((state) => ({ journalEntries: [...state.journalEntries, journalEntry] }));
                get().addLog("REFUND", "Return", returnId, `Refunded $${amount}`);
            },

            requestReservation: async (res) => {
                const state = get();
                const variantId = res.product_variant_id;

                try {
                    // 1. Post to backend
                    await api.post('/reservations', {
                        customer_name: res.customer_name,
                        customer_phone: res.customer_phone,
                        product_variant_id: variantId,
                        notes: res.notes
                    });

                    // 2. Refresh full state from backend to get the new ID and updated stock
                    await get().fetchERPState();

                    get().addLog("RESERVE", "Reservation", "NEW", `New reservation request from ${res.customer_name}`);
                } catch (error) {
                    console.error("Reservation Error:", error);
                    throw error;
                }
            },

            updateReservationStatus: async (id, status, prepayment) => {
                try {
                    await api.patch(`/reservations/${id}`, { status, prepayment });

                    // Refresh full state
                    await get().fetchERPState();

                    get().addLog("STATUS", "Reservation", id, `Updated reservation status to ${status}`);
                } catch (e: any) {
                    console.error("Failed to update reservation status:", e);
                    throw e;
                }
            },

            recordPrepayment: async (id, amount, method, paymentProof) => {
                try {
                    await api.post('/prepayments', { id, amount, method, payment_proof: paymentProof });

                    // Refresh full state
                    await get().fetchERPState();

                    get().addLog("PAYMENT", "Reservation", id, `Recorded $${amount} prepayment via ${method}`);
                } catch (e: any) {
                    console.error("Failed to record prepayment:", e);
                    throw e;
                }
            },

            addTask: async (task) => {
                try {
                    await api.post('/tasks', task);
                    await get().fetchERPState();
                    get().addLog("TASK", "Employee", task.employee_id, `New task assigned: ${task.title}`);
                } catch (e: any) {
                    console.error("Failed to add task:", e);
                    throw e;
                }
            },

            updateTaskStatus: async (id, status) => {
                try {
                    await api.patch(`/tasks/${id}`, { status });
                    await get().fetchERPState();
                    get().addLog("STATUS", "Task", id, `Task status set to ${status}`);
                } catch (e: any) {
                    console.error("Failed to update task status:", e);
                    throw e;
                }
            },

            adjustStock: async ({ batchId, type, quantity, reason }) => {
                try {
                    await api.post('/adjust-stock', { batchId, type, quantity, reason });
                    await get().fetchERPState();
                    get().addLog("ADJUST", "Batch", batchId, `${type.toUpperCase()} adjustment of ${Math.abs(quantity)} units. Reason: ${reason}`);
                } catch (e: any) {
                    console.error("Stock adjustment failed:", e);
                    throw e;
                }
            },

            /**
             * Net journal balance for an account.
             * Assets & expenses (Cash, Inventory, COGS, AR): debit − credit
             * Liabilities, equity & revenue (AP, Deposits, Revenue): credit − debit
             */
            getAccountBalance: (accountName) => {
                const creditNormal = new Set([
                    'Revenue',
                    'Accounts Payable',
                    'Customer Deposits',
                ]);
                let debit = 0;
                let credit = 0;
                get().journalEntries.forEach((je) => {
                    je.items?.forEach((item) => {
                        if (item.account_name !== accountName) return;
                        debit += Number(item.debit) || 0;
                        credit += Number(item.credit) || 0;
                    });
                });
                return creditNormal.has(accountName) ? credit - debit : debit - credit;
            },

            // On-hand stock at cost (physical batches — source of truth for shelf value)
            getInventoryValue: () =>
                get().batches.reduce((sum, b) => {
                    if ((b as any).status === 'void') return sum;
                    return sum + Number(b.quantity_remaining) * Number(b.unit_cost);
                }, 0),

            getTotalRevenue: () => get().getAccountBalance('Revenue'),

            getCashReceived: () => get().getAccountBalance('Cash'),

            getDepositsHeld: () => get().getAccountBalance('Customer Deposits'),

            getReceivables: () => {
                // Prefer open invoices (what customers still owe on completed sales)
                const fromInvoices = get().invoices.reduce((sum, inv) => {
                    if (inv.status === 'paid') return sum;
                    return sum + Math.max(0, Number(inv.total_amount) - Number(inv.paid_amount));
                }, 0);
                if (get().invoices.length > 0) return fromInvoices;
                return Math.max(0, get().getAccountBalance('Accounts Receivable'));
            },

            // Always from journal — orderItems alone understated COGS when some sales lacked cost rows
            getTotalCOGS: () => get().getAccountBalance('COGS'),

            getGrossProfit: () => get().getTotalRevenue() - get().getTotalCOGS(),

            getNetProfit: () => get().getGrossProfit(),
        }),
        {
            name: "rina-atelier-erp-v2",
            // Do NOT persist catalog/dashboard data — it goes stale and looks "inconsistent" on refresh.
            // Always reload products/stock/reservations/finance from the API.
            partialize: (state) => ({
                token: state.token,
                currentUser: state.currentUser,
                costMethod: state.costMethod,
                isPeriodLocked: state.isPeriodLocked,
                logs: state.logs,
            }),
        }
    )
);
