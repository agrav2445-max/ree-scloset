import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { authenticate } from './middleware/auth';
import {
    addNotificationClient,
    getRecentNotifications,
    publishNotification,
} from './notifications';

dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env.local'), override: true });
dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });

const app = express();
const prisma = new PrismaClient({
    datasources: {
        db: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL },
    },
});
const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'rina-secret-key-12345';
const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGIN || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

app.set('trust proxy', 1);

// CORS must run before static uploads so WebGL/texture loads get ACAO headers
app.use(
    cors({
        origin: FRONTEND_ORIGINS.length ? FRONTEND_ORIGINS : true,
        credentials: true,
    })
);

// --- IMAGE STORAGE ---
const UPLOADS_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

const saveImage = (base64String: string): string => {
    if (!base64String || !base64String.startsWith('data:image')) return base64String;

    try {
        const matches = base64String.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) return base64String;

        const extensionRaw = matches[1].toLowerCase().replace('+xml', '');
        const extension = extensionRaw === 'jpeg' ? 'jpg' : extensionRaw.split(/[^a-z0-9]/)[0] || 'jpg';
        const data = Buffer.from(matches[2], 'base64');
        const fileName = `${uuidv4()}.${extension}`;
        const filePath = path.join(UPLOADS_DIR, fileName);

        fs.writeFileSync(filePath, data);
        return `/uploads/${fileName}`;
    } catch (e) {
        console.error("Save image error:", e);
        return base64String;
    }
};

const processImages = (images: unknown): string[] | undefined => {
    if (!Array.isArray(images)) return undefined;
    return images.map((img) => (typeof img === 'string' ? saveImage(img) : img));
};

const stripPassword = <T extends Record<string, any>>(row: T) => {
    if (!row || typeof row !== 'object') return row;
    const { password, ...safe } = row;
    return safe as Omit<T, 'password'>;
};

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- HEALTH CHECK ---
app.get('/api/health', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({
            status: 'ok',
            database: 'connected',
            branch: process.env.NEON_BRANCH || null,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        res.status(503).json({
            status: 'error',
            database: 'disconnected',
            timestamp: new Date().toISOString(),
        });
    }
});

// --- AUTHENTICATION (STAFF) ---
app.post('/api/auth/staff-login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const identifier = String(username || "").trim();
        const employee = await prisma.employee.findFirst({
            where: {
                OR: [
                    { username: { equals: identifier, mode: "insensitive" } },
                    { email: { equals: identifier, mode: "insensitive" } }
                ]
            }
        });

        if (!employee || !employee.password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, employee.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: employee.id, role: employee.role, department: employee.department, name: employee.name, type: 'staff' },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: employee.id,
                name: employee.name,
                role: employee.role,
                department: employee.department,
                type: 'staff'
            }
        });
    } catch (error: any) {
        console.error("Staff Login error:", error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// --- AUTHENTICATION (CUSTOMERS) ---
app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { name, email, phone, password: hashedPassword, role: 'customer' }
        });
        const token = jwt.sign({ id: user.id, role: user.role, type: 'customer' }, JWT_SECRET, { expiresIn: '24h' });
        const { password: _pw, ...safeUser } = user;
        res.status(201).json({ user: safeUser, token });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body; // username can be email
    try {
        const identifier = String(username || "").trim();
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: { equals: identifier, mode: "insensitive" } },
                    { username: { equals: identifier, mode: "insensitive" } }
                ]
            }
        });

        if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, role: user.role, type: 'customer' }, JWT_SECRET, { expiresIn: '24h' });
        const { password: _pw, ...safeUser } = user;
        res.json({ user: safeUser, token });
    } catch (error: any) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// --- USER MANAGEMENT ---
app.get('/api/users', authenticate, async (req, res) => {
    const users = await prisma.user.findMany();
    res.json(users.map(stripPassword));
});

app.put('/api/users/:id', authenticate, async (req, res) => {
    try {
        const updated = await prisma.user.update({
            where: { id: String(req.params.id) },
            data: req.body
        });
        res.json(updated);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/users/:id', authenticate, async (req, res) => {
    try {
        await prisma.user.delete({ where: { id: String(req.params.id) } });
        res.json({ success: true });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- CATALOG MANAGEMENT (PUBLIC GET, PROTECTED WRITE) ---
app.get('/api/categories', async (req, res) => {
    const categories = await prisma.category.findMany();
    res.json(categories);
});

app.post('/api/categories', authenticate, async (req, res) => {
    const { name } = req.body;
    try {
        const category = await prisma.category.create({ data: { name } });
        res.json(category);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/categories/:id', authenticate, async (req, res) => {
    try {
        const linked = await prisma.product.count({ where: { category_id: String(req.params.id) } });
        if (linked > 0) {
            return res.status(400).json({ error: `Cannot delete category — ${linked} product(s) still use it.` });
        }
        await prisma.category.delete({ where: { id: String(req.params.id) } });
        res.json({ success: true });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/brands', async (req, res) => {
    const brands = await prisma.brand.findMany();
    res.json(brands);
});

app.post('/api/brands', authenticate, async (req, res) => {
    const { name } = req.body;
    try {
        const brand = await prisma.brand.create({ data: { name } });
        res.json(brand);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/brands/:id', authenticate, async (req, res) => {
    try {
        const linked = await prisma.product.count({ where: { brand_id: String(req.params.id) } });
        if (linked > 0) {
            return res.status(400).json({ error: `Cannot delete brand — ${linked} product(s) still use it.` });
        }
        await prisma.brand.delete({ where: { id: String(req.params.id) } });
        res.json({ success: true });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/products', async (req, res) => {
    const products = await prisma.product.findMany({ include: { variants: true } });
    res.json(products);
});

/** Public storefront catalog — no auth required (so refresh stays consistent for guests) */
app.get('/api/catalog', async (_req, res) => {
    try {
        const [products, variants, batches, categories, brands] = await Promise.all([
            prisma.product.findMany({ where: { is_active: true } }),
            prisma.variant.findMany(),
            prisma.inventoryBatch.findMany({
                where: { OR: [{ status: 'active' }, { status: null }] },
                select: {
                    id: true,
                    product_variant_id: true,
                    location_id: true,
                    quantity_remaining: true,
                    quantity_reserved: true,
                    unit_cost: true,
                    purchase_date: true,
                    status: true,
                }
            }),
            prisma.category.findMany(),
            prisma.brand.findMany(),
        ]);
        res.json({ products, variants, batches, categories, brands });
    } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to load catalog' });
    }
});

app.post('/api/products', authenticate, async (req, res) => {
    const data = req.body;
    try {
        if (data.image) {
            data.image = saveImage(data.image);
        }
        if (data.images) {
            data.images = processImages(data.images);
        }
        const product = await prisma.product.create({ data });
        res.json(product);
    } catch (error: any) {
        if (error.code === 'P1017') {
            res.status(400).json({ error: 'Payload too large or connection closed. Image storage optimized now, please retry.' });
        } else {
            res.status(400).json({ error: error.message });
        }
    }
});

app.patch('/api/products/:id', authenticate, async (req, res) => {
    const data = req.body;
    const { id } = req.params;
    try {
        if (data.image) {
            data.image = saveImage(data.image);
        }
        if (data.images) {
            data.images = processImages(data.images);
        }
        const updated = await prisma.product.update({
            where: { id: String(id) },
            data: data
        });
        res.json(updated);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/products/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.$transaction(async (tx) => {
            const variants = await tx.variant.findMany({ where: { product_id: String(id) } });
            const variantIds = variants.map(v => v.id);

            if (variantIds.length) {
                const batches = await tx.inventoryBatch.findMany({ where: { product_variant_id: { in: variantIds } } });
                const batchIds = batches.map(b => b.id);

                if (batchIds.length) {
                    await tx.orderItemBatch.deleteMany({ where: { batch_id: { in: batchIds } } });
                    await tx.inventoryTransaction.deleteMany({ where: { batch_id: { in: batchIds } } });
                    await tx.inventoryBatch.deleteMany({ where: { id: { in: batchIds } } });
                }

                await tx.reservation.deleteMany({ where: { product_variant_id: { in: variantIds } } });
                await tx.orderItem.deleteMany({ where: { product_variant_id: { in: variantIds } } });
                await tx.inventoryTransaction.deleteMany({ where: { product_variant_id: { in: variantIds } } });
                await tx.variant.deleteMany({ where: { id: { in: variantIds } } });
            }

            await tx.product.delete({ where: { id: String(id) } });
        });
        res.json({ success: true });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/variants', async (req, res) => {
    const variants = await prisma.variant.findMany();
    res.json(variants);
});

app.post('/api/variants', authenticate, async (req, res) => {
    try {
        const variant = await prisma.variant.create({ data: req.body });
        res.json(variant);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- INVENTORY & LOGISTICS (PROTECTED) ---
app.get('/api/locations', authenticate, async (req, res) => {
    const locations = await prisma.location.findMany();
    res.json(locations);
});

app.post('/api/locations', authenticate, async (req, res) => {
    try {
        const location = await prisma.location.create({ data: req.body });
        res.json(location);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/batches', authenticate, async (req, res) => {
    const batches = await prisma.inventoryBatch.findMany({
        include: { variant: { include: { product: true } } }
    });
    res.json(batches);
});

app.post('/api/batches', authenticate, async (req, res) => {
    const { product_variant_id, location_id, quantity_remaining, unit_cost, purchase_date } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const batchId = uuidv4();
            const timestamp = purchase_date ? new Date(purchase_date) : new Date();

            const batch = await tx.inventoryBatch.create({
                data: {
                    id: batchId,
                    product_variant_id,
                    location_id,
                    quantity_remaining: Number(quantity_remaining),
                    unit_cost: Number(unit_cost),
                    purchase_date: timestamp,
                    status: 'active'
                }
            });

            await tx.inventoryTransaction.create({
                data: {
                    product_variant_id,
                    batch_id: batchId,
                    location_id,
                    type: 'IN',
                    quantity: Number(quantity_remaining),
                    reference_type: 'PURCHASE',
                    reference_id: batchId,
                    created_at: timestamp
                }
            });

            // Financial Entry
            const totalValue = Number(unit_cost) * Number(quantity_remaining);
            const journalEntry = await tx.journalEntry.create({
                data: {
                    date: timestamp,
                    description: `Stock Inbound - Batch ${batchId}`,
                    reference_type: 'BATCH',
                    reference_id: batchId
                }
            });

            await tx.journalEntryItem.createMany({
                data: [
                    { journal_entry_id: journalEntry.id, account_name: 'Inventory', debit: totalValue, credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Accounts Payable', debit: 0, credit: totalValue }
                ]
            });

            return batch;
        });
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/adjust-stock', authenticate, async (req, res) => {
    const { batchId, type, quantity, reason } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const batch = await tx.inventoryBatch.findUnique({ where: { id: String(batchId) } });
            if (!batch) throw new Error("Batch not found");
            if ((batch as any).status === 'void') throw new Error("Cannot adjust a voided batch");

            const delta = (type === 'damage' || type === 'loss') ? -Math.abs(Number(quantity)) : Math.abs(Number(quantity));
            const reserved = batch.quantity_reserved || 0;
            const newQty = batch.quantity_remaining + delta;
            if (newQty < reserved) {
                throw new Error(`Cannot reduce below reserved quantity (${reserved} reserved)`);
            }
            if (newQty < 0) throw new Error("Quantity cannot be negative");

            const updated = await tx.inventoryBatch.update({
                where: { id: String(batchId) },
                data: { quantity_remaining: newQty }
            });

            await tx.inventoryTransaction.create({
                data: {
                    product_variant_id: batch.product_variant_id,
                    batch_id: batch.id,
                    location_id: batch.location_id,
                    type: 'ADJUSTMENT',
                    quantity: Math.abs(delta),
                    reference_type: String(type).toUpperCase(),
                    reference_id: reason || type,
                    created_at: new Date()
                }
            });

            // Book inventory write-off for damage/loss
            if (delta < 0) {
                const value = Math.abs(delta) * Number(batch.unit_cost);
                const je = await tx.journalEntry.create({
                    data: {
                        date: new Date(),
                        description: `Stock ${type} — ${reason || batchId}`,
                        reference_type: 'ADJUSTMENT',
                        reference_id: batchId
                    }
                });
                await tx.journalEntryItem.createMany({
                    data: [
                        { journal_entry_id: je.id, account_name: 'Inventory Shrinkage', debit: value, credit: 0 },
                        { journal_entry_id: je.id, account_name: 'Inventory', debit: 0, credit: value }
                    ]
                });
            }

            return updated;
        });
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- SALES & RESERVATIONS ---
app.get('/api/reservations', authenticate, async (req, res) => {
    const reservations = await prisma.reservation.findMany({
        include: { variant: { include: { product: true } }, employee: true }
    });
    res.json(reservations);
});

app.post('/api/reservations', async (req, res) => {
    // PUBLIC API (for customers) — locks 1 unit of the exact variant (size/color)
    try {
        const data = req.body;
        if (!data.product_variant_id) {
            return res.status(400).json({ error: 'product_variant_id is required' });
        }

        const result = await prisma.$transaction(async (tx) => {
            const variant = await tx.variant.findUnique({
                where: { id: data.product_variant_id },
                include: { product: true }
            });
            if (!variant) throw new Error('Selected size/color is not available');

            const batches = await tx.inventoryBatch.findMany({
                where: {
                    product_variant_id: data.product_variant_id,
                    quantity_remaining: { gt: 0 },
                    OR: [{ status: 'active' }, { status: null }]
                },
                orderBy: { purchase_date: 'asc' }
            });

            let needed = 1;
            const reservedRecords: { batch_id: string; quantity: number }[] = [];
            for (const b of batches) {
                if (needed <= 0) break;
                const avail = b.quantity_remaining - (b.quantity_reserved || 0);
                if (avail <= 0) continue;
                const taking = Math.min(avail, needed);
                await tx.inventoryBatch.update({
                    where: { id: b.id },
                    data: { quantity_reserved: { increment: taking } }
                });
                reservedRecords.push({ batch_id: b.id, quantity: taking });
                needed -= taking;
            }
            if (needed > 0) throw new Error(`Out of stock for ${variant.size} / ${variant.color}`);

            const notes = data.notes || `Requested: ${variant.product.name} — ${variant.size} / ${variant.color}`;

            return tx.reservation.create({
                data: {
                    customer_name: data.customer_name,
                    customer_phone: data.customer_phone,
                    product_variant_id: data.product_variant_id,
                    notes,
                    status: 'pending',
                    reserved_batches: reservedRecords,
                    payment_proof: data.payment_proof || null
                }
            });
        });

        res.status(201).json(result);
        publishNotification({
            type: 'reservation',
            title: 'New fitting request',
            body: `${result.customer_name} · ${result.notes || 'Reserved an item'}`,
            meta: { reservationId: result.id, status: result.status },
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/prepayments', authenticate, async (req, res) => {
    const { id, amount, method, payment_proof } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.findUnique({
                where: { id: String(id) },
                include: { variant: { include: { product: true } } }
            });
            if (!reservation) throw new Error("Reservation not found");
            if (['completed', 'cancelled', 'expired'].includes(reservation.status)) {
                throw new Error(`Cannot take payment on a ${reservation.status} reservation`);
            }

            const payAmount = Number(amount);
            if (!payAmount || payAmount <= 0) throw new Error("Payment amount must be greater than 0");

            const currentPrepayment = Number(reservation.prepayment_amount || 0);
            const newPrepayment = currentPrepayment + payAmount;
            const price = Number(
                reservation.variant?.selling_price ||
                reservation.variant?.product?.selling_price ||
                0
            );

            let newStatus = reservation.status;
            if (price > 0 && newPrepayment >= price) {
                newStatus = 'confirmed_paid_fully';
            } else if (reservation.status === 'pending' || reservation.status === 'reserved' || reservation.status === 'confirmed_no_prepayment') {
                newStatus = 'confirmed_prepaid';
            }

            const updateData: any = {
                prepayment_amount: newPrepayment,
                status: newStatus
            };
            if (payment_proof) {
                updateData.payment_proof = payment_proof.startsWith('data:image')
                    ? saveImage(payment_proof)
                    : payment_proof;
            }

            const updated = await tx.reservation.update({
                where: { id: String(id) },
                data: updateData
            });

            const timestamp = new Date();
            const journalEntry = await tx.journalEntry.create({
                data: {
                    date: timestamp,
                    description: `Payment received (${method || 'Cash'}) for Reservation ${id}${payment_proof ? ' [proof attached]' : ''}`,
                    reference_type: 'PREPAYMENT',
                    reference_id: id
                }
            });

            await tx.journalEntryItem.createMany({
                data: [
                    { journal_entry_id: journalEntry.id, account_name: 'Cash', debit: payAmount, credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Customer Deposits', debit: 0, credit: payAmount }
                ]
            });

            return updated;
        });
        res.json(result);
        publishNotification({
            type: 'payment',
            title: 'Payment received',
            body: `$${Number(amount).toFixed(2)} · ${method || 'Cash'} · reservation ${String(id).slice(0, 8)}`,
            meta: { reservationId: id, amount: Number(amount), method },
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/payments', authenticate, async (req, res) => {
    const { invoiceId, amount, paymentMethod } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const invoice = await tx.invoice.findUnique({ where: { id: String(invoiceId) } });
            if (!invoice) throw new Error("Invoice not found");

            const newPaidAmount = Number(invoice.paid_amount) + Number(amount);
            const status = newPaidAmount >= Number(invoice.total_amount) ? 'paid' : 'partial';

            const updated = await tx.invoice.update({
                where: { id: String(invoiceId) },
                data: { paid_amount: newPaidAmount, status }
            });

            const payment = await tx.payment.create({
                data: { invoice_id: String(invoiceId), amount: Number(amount), payment_method: paymentMethod || 'Cash' }
            });

            // Since our Sale entry natively dumped everything into revenue without splitting AR, 
            // Logging the cash debit here balances the actual real-world cash drawer flow
            const timestamp = new Date();
            const journalEntry = await tx.journalEntry.create({
                data: { date: timestamp, description: `Payment received (${paymentMethod}) for Invoice ${invoiceId}`, reference_type: 'PAYMENT', reference_id: payment.id }
            });
            await tx.journalEntryItem.createMany({
                data: [
                    { journal_entry_id: journalEntry.id, account_name: 'Cash', debit: Number(amount), credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Accounts Receivable', debit: 0, credit: Number(amount) }
                ]
            });

            return updated;
        });
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.patch('/api/reservations/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    const { status, prepayment, payment_proof } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.findUnique({
                where: { id: String(id) },
                include: { variant: { include: { product: true } } }
            });
            if (!reservation) throw new Error("Reservation not found");

            const prevStatus = reservation.status;
            const incomingPrepay = prepayment !== undefined ? Number(prepayment) : undefined;
            const effectivePrepay = incomingPrepay !== undefined
                ? incomingPrepay
                : Number(reservation.prepayment_amount || 0);

            const updateData: any = {
                status,
                prepayment_amount: effectivePrepay
            };
            if (payment_proof) {
                updateData.payment_proof = String(payment_proof).startsWith('data:image')
                    ? saveImage(payment_proof)
                    : payment_proof;
            }

            let updated = await tx.reservation.update({
                where: { id: String(id) },
                data: updateData
            });

            const releaseLocks = async () => {
                const records = (reservation.reserved_batches as any[]) || [];
                for (const r of records) {
                    await tx.inventoryBatch.update({
                        where: { id: r.batch_id },
                        data: { quantity_reserved: { decrement: r.quantity } }
                    });
                }
            };

            // Lock stock when explicitly marked reserved (skip if already locked at create)
            if (status === 'reserved' && prevStatus !== 'reserved') {
                let reservedRecords = (reservation.reserved_batches as any[]) || [];
                if (reservedRecords.length === 0) {
                    const batches = await tx.inventoryBatch.findMany({
                        where: {
                            product_variant_id: reservation.product_variant_id,
                            quantity_remaining: { gt: 0 },
                            OR: [{ status: 'active' }, { status: null }]
                        },
                        orderBy: { purchase_date: 'asc' }
                    });
                    let needed = 1;
                    reservedRecords = [];
                    for (const b of batches) {
                        if (needed <= 0) break;
                        const avail = b.quantity_remaining - (b.quantity_reserved || 0);
                        if (avail <= 0) continue;
                        const taking = Math.min(avail, needed);
                        await tx.inventoryBatch.update({
                            where: { id: b.id },
                            data: { quantity_reserved: { increment: taking } }
                        });
                        reservedRecords.push({ batch_id: b.id, quantity: taking });
                        needed -= taking;
                    }
                    if (needed > 0) throw new Error("Insufficient stock.");
                    updated = await tx.reservation.update({
                        where: { id: String(id) },
                        data: { reserved_batches: reservedRecords }
                    });
                }
            } else if (status === 'cancelled' || status === 'expired') {
                await releaseLocks();
                updated = await tx.reservation.update({
                    where: { id: String(id) },
                    data: { reserved_batches: [] }
                });
            } else if (
                (status === 'completed' || status === 'confirmed_paid_fully') &&
                prevStatus !== 'completed' &&
                prevStatus !== 'cancelled' &&
                prevStatus !== 'expired'
            ) {
                // Note: prevStatus may already be confirmed_paid_fully from /prepayments
                // (full balance collected earlier). That status alone does NOT deduct stock —
                // we still must run this sale path when closing the reservation.
                let reservedBatches = Array.isArray(reservation.reserved_batches)
                    ? (reservation.reserved_batches as { batch_id: string; quantity: number }[])
                    : [];
                const variantId = reservation.product_variant_id;
                const alreadyLocked = reservedBatches.length > 0;

                if (!alreadyLocked) {
                    const batches = await tx.inventoryBatch.findMany({
                        where: {
                            product_variant_id: variantId,
                            quantity_remaining: { gt: 0 },
                            OR: [{ status: 'active' }, { status: null }]
                        },
                        orderBy: { purchase_date: 'asc' }
                    });
                    let needed = 1;
                    for (const b of batches) {
                        if (needed <= 0) break;
                        const avail = b.quantity_remaining - (b.quantity_reserved || 0);
                        if (avail <= 0) continue;
                        const taking = Math.min(avail, needed);
                        reservedBatches.push({ batch_id: b.id, quantity: taking });
                        needed -= taking;
                    }
                    if (needed > 0) throw new Error("Insufficient stock to finalize sale.");
                }

                const orderId = uuidv4();
                const timestamp = new Date();
                let totalCOGS = 0;
                const qty = reservedBatches.reduce((s, r) => s + Number(r.quantity || 0), 0) || 1;

                const variant = await tx.variant.findUnique({
                    where: { id: variantId },
                    include: { product: true }
                });
                const priceAtTime = Number(variant?.selling_price || variant?.product?.selling_price || 0);
                const totalRevenue = priceAtTime * qty;
                const prepaymentAmount = effectivePrepay;

                // If staff marks paid-in-full here without prior /prepayments, book cash now
                const priorDeposit = Number(reservation.prepayment_amount || 0);
                const freshCash = Math.max(0, prepaymentAmount - priorDeposit);
                if (freshCash > 0) {
                    const cashJe = await tx.journalEntry.create({
                        data: {
                            date: timestamp,
                            description: `Full payment received for Reservation ${String(id)}`,
                            reference_type: 'PREPAYMENT',
                            reference_id: String(id)
                        }
                    });
                    await tx.journalEntryItem.createMany({
                        data: [
                            { journal_entry_id: cashJe.id, account_name: 'Cash', debit: freshCash, credit: 0 },
                            { journal_entry_id: cashJe.id, account_name: 'Customer Deposits', debit: 0, credit: freshCash }
                        ]
                    });
                }

                await tx.order.create({
                    data: { id: orderId, customer_id: reservation.customer_name, status: 'completed', total_amount: totalRevenue, created_at: timestamp }
                });

                const orderItemId = uuidv4();
                await tx.orderItem.create({
                    data: { id: orderItemId, order_id: orderId, product_variant_id: variantId, quantity: qty, price_at_time: priceAtTime, cost_at_time: 0 }
                });

                for (const rb of reservedBatches) {
                    const takeQty = Number(rb.quantity || 0);
                    if (!rb.batch_id || takeQty <= 0) continue;

                    const batch = await tx.inventoryBatch.findUnique({ where: { id: rb.batch_id } });
                    if (!batch) {
                        throw new Error(`Inventory batch ${rb.batch_id} missing — cannot finalize sale.`);
                    }
                    if (batch.quantity_remaining < takeQty) {
                        throw new Error(`Not enough stock on batch to finalize sale (need ${takeQty}, have ${batch.quantity_remaining}).`);
                    }

                    const reservedRelease = alreadyLocked
                        ? Math.min(takeQty, batch.quantity_reserved || 0)
                        : 0;

                    await tx.inventoryBatch.update({
                        where: { id: rb.batch_id },
                        data: reservedRelease > 0
                            ? {
                                quantity_remaining: { decrement: takeQty },
                                quantity_reserved: { decrement: reservedRelease }
                            }
                            : {
                                quantity_remaining: { decrement: takeQty }
                            }
                    });
                    totalCOGS += takeQty * Number(batch.unit_cost);
                    await tx.orderItemBatch.create({
                        data: { order_item_id: orderItemId, batch_id: batch.id, quantity: takeQty, cost_at_time: batch.unit_cost }
                    });
                    await tx.inventoryTransaction.create({
                        data: {
                            product_variant_id: variantId,
                            batch_id: batch.id,
                            location_id: batch.location_id,
                            type: 'OUT',
                            quantity: takeQty,
                            reference_type: 'SALE',
                            reference_id: orderId,
                            created_at: timestamp
                        }
                    });
                }

                await tx.orderItem.update({ where: { id: orderItemId }, data: { cost_at_time: totalCOGS / qty } });

                await tx.invoice.create({
                    data: {
                        customer_id: reservation.customer_name,
                        order_id: orderId,
                        total_amount: totalRevenue,
                        paid_amount: Math.min(prepaymentAmount, totalRevenue),
                        status: prepaymentAmount >= totalRevenue ? 'paid' : (prepaymentAmount > 0 ? 'partial' : 'unpaid')
                    }
                });

                const journalEntry = await tx.journalEntry.create({
                    data: { date: timestamp, description: `Sale from Reservation ${String(id)}`, reference_type: 'SALE', reference_id: orderId }
                });

                const jeItems = [
                    { journal_entry_id: journalEntry.id, account_name: 'Accounts Receivable', debit: totalRevenue, credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Revenue', debit: 0, credit: totalRevenue },
                    { journal_entry_id: journalEntry.id, account_name: 'COGS', debit: totalCOGS, credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Inventory', debit: 0, credit: totalCOGS }
                ];

                if (prepaymentAmount > 0) {
                    const applied = Math.min(prepaymentAmount, totalRevenue);
                    jeItems.push({ journal_entry_id: journalEntry.id, account_name: 'Customer Deposits', debit: applied, credit: 0 });
                    jeItems.push({ journal_entry_id: journalEntry.id, account_name: 'Accounts Receivable', debit: 0, credit: applied });
                }

                await tx.journalEntryItem.createMany({ data: jeItems });

                // Force completed when sale is done from confirmed_paid_fully
                if (status === 'confirmed_paid_fully') {
                    updated = await tx.reservation.update({
                        where: { id: String(id) },
                        data: { status: 'completed', reserved_batches: [] }
                    });
                } else {
                    updated = await tx.reservation.update({
                        where: { id: String(id) },
                        data: { reserved_batches: [] }
                    });
                }
            }

            return updated;
        }, { maxWait: 15000, timeout: 30000 });
        res.json(result);

        if (status === 'completed' || status === 'confirmed_paid_fully') {
            publishNotification({
                type: 'sale',
                title: 'Sale completed',
                body: `${result.customer_name || 'Customer'} · fitting closed & stock updated`,
                meta: { reservationId: id, status: result.status },
            });
        } else if (status === 'cancelled' || status === 'expired') {
            publishNotification({
                type: 'cancel',
                title: 'Reservation cancelled',
                body: `${result.customer_name || 'Customer'} · stock released`,
                meta: { reservationId: id, status },
            });
        } else if (status === 'reserved') {
            publishNotification({
                type: 'reservation',
                title: 'Item reserved',
                body: `${result.customer_name || 'Customer'} tagged as reserved`,
                meta: { reservationId: id, status },
            });
        }
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- REAL-TIME STAFF NOTIFICATIONS (SSE) ---
app.get('/api/notifications/recent', authenticate, (_req, res) => {
    res.json(getRecentNotifications(30));
});

app.get('/api/notifications/stream', (req, res) => {
    const header = req.headers.authorization;
    const bearer = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const token = (req.query.token as string | undefined) || bearer;

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        jwt.verify(token, JWT_SECRET);
    } catch {
        return res.status(403).json({ error: 'Invalid or expired token.' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof (res as any).flushHeaders === 'function') (res as any).flushHeaders();

    addNotificationClient(res);
});

// --- STAFF & TASKS (PROTECTED) ---
app.get('/api/employees', authenticate, async (req, res) => {
    const list = await prisma.employee.findMany();
    res.json(list.map(stripPassword));
});

app.post('/api/employees', authenticate, async (req, res) => {
    try {
        const data = { ...req.body };
        if (data.password) data.password = await bcrypt.hash(data.password, 10);
        const emp = await prisma.employee.create({ data });
        res.json(stripPassword(emp));
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.patch('/api/employees/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    try {
        const data = { ...req.body };
        if (data.password) data.password = await bcrypt.hash(data.password, 10);
        const updated = await prisma.employee.update({ where: { id: String(id) }, data });
        res.json(stripPassword(updated));
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/employees/:id', authenticate, async (req, res) => {
    try {
        await prisma.$transaction(async (tx) => {
            await tx.employeeTask.deleteMany({ where: { employee_id: String(req.params.id) } });
            await tx.reservation.updateMany({
                where: { assigned_employee_id: String(req.params.id) },
                data: { assigned_employee_id: null }
            });
            await tx.employee.delete({ where: { id: String(req.params.id) } });
        });
        res.json({ success: true });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/tasks', authenticate, async (req, res) => {
    const tasks = await prisma.employeeTask.findMany();
    res.json(tasks);
});

app.post('/api/tasks', authenticate, async (req, res) => {
    try {
        const task = await prisma.employeeTask.create({ data: req.body });
        res.json(task);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.patch('/api/tasks/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    try {
        const updated = await prisma.employeeTask.update({ where: { id: String(id) }, data: req.body });
        res.json(updated);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- ACCOUNTING & STATE ---
app.get('/api/journal-entries', authenticate, async (req, res) => {
    const entries = await prisma.journalEntry.findMany({ include: { items: true } });
    res.json(entries);
});

app.get('/api/erp/state', authenticate, async (req, res) => {
    try {
        const [products, variants, batches, transactions, categories, brands, locations, reservations, journalEntries, employees, orders, invoices, payments, tasks] = await Promise.all([
            prisma.product.findMany({ include: { variants: true } }),
            prisma.variant.findMany(),
            prisma.inventoryBatch.findMany(),
            prisma.inventoryTransaction.findMany(),
            prisma.category.findMany(),
            prisma.brand.findMany(),
            prisma.location.findMany(),
            prisma.reservation.findMany({ include: { variant: { include: { product: true } } } }),
            prisma.journalEntry.findMany({ include: { items: true } }),
            prisma.employee.findMany(),
            prisma.order.findMany({ include: { items: { include: { batches: true } } } }),
            prisma.invoice.findMany({ include: { payments: true } }),
            prisma.payment.findMany(),
            prisma.employeeTask.findMany()
        ]);
        res.json({
            products,
            variants,
            batches,
            transactions,
            categories,
            brands,
            locations,
            reservations,
            journalEntries,
            employees: employees.map(stripPassword),
            orders,
            invoices,
            payments,
            tasks
        });
    } catch (error) {
        console.error("Bulk fetch error:", error);
        res.status(500).json({ error: 'Failed to fetch ERP state' });
    }
});

app.post('/api/transfer-stock', authenticate, async (req, res) => {
    const { variantId, fromLocationId, toLocationId, quantity } = req.body;
    try {
        if (!variantId || !fromLocationId || !toLocationId || !quantity) {
            return res.status(400).json({ error: 'Missing transfer fields' });
        }
        if (fromLocationId === toLocationId) {
            return res.status(400).json({ error: 'Origin and destination must differ' });
        }

        const result = await prisma.$transaction(async (tx) => {
            let remaining = Number(quantity);
            const originBatches = await tx.inventoryBatch.findMany({
                where: {
                    product_variant_id: variantId,
                    location_id: fromLocationId,
                    quantity_remaining: { gt: 0 },
                    OR: [{ status: 'active' }, { status: null }]
                },
                orderBy: { purchase_date: 'asc' }
            });

            const moved: any[] = [];
            const timestamp = new Date();

            for (const batch of originBatches) {
                if (remaining <= 0) break;
                const available = batch.quantity_remaining - (batch.quantity_reserved || 0);
                if (available <= 0) continue;
                const taking = Math.min(available, remaining);

                await tx.inventoryBatch.update({
                    where: { id: batch.id },
                    data: { quantity_remaining: { decrement: taking } }
                });

                const newBatch = await tx.inventoryBatch.create({
                    data: {
                        product_variant_id: variantId,
                        location_id: toLocationId,
                        quantity_remaining: taking,
                        quantity_reserved: 0,
                        unit_cost: batch.unit_cost,
                        purchase_date: batch.purchase_date,
                        status: 'active'
                    }
                });

                await tx.inventoryTransaction.createMany({
                    data: [
                        {
                            product_variant_id: variantId,
                            batch_id: batch.id,
                            location_id: fromLocationId,
                            type: 'TRANSFER',
                            quantity: taking,
                            reference_type: 'TRANSFER_OUT',
                            reference_id: toLocationId,
                            created_at: timestamp
                        },
                        {
                            product_variant_id: variantId,
                            batch_id: newBatch.id,
                            location_id: toLocationId,
                            type: 'TRANSFER',
                            quantity: taking,
                            reference_type: 'TRANSFER_IN',
                            reference_id: fromLocationId,
                            created_at: timestamp
                        }
                    ]
                });

                moved.push({ fromBatchId: batch.id, toBatchId: newBatch.id, quantity: taking });
                remaining -= taking;
            }

            if (remaining > 0) throw new Error('Insufficient available stock at origin location');
            return { moved, quantity: Number(quantity) };
        });

        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/void-batch', authenticate, async (req, res) => {
    const { batchId, reason } = req.body;
    try {
        if (!batchId) return res.status(400).json({ error: 'batchId is required' });

        const result = await prisma.$transaction(async (tx) => {
            const batch = await tx.inventoryBatch.findUnique({ where: { id: batchId } });
            if (!batch) throw new Error('Batch not found');
            if ((batch as any).status === 'void') throw new Error('Batch already voided');
            if ((batch.quantity_reserved || 0) > 0) {
                throw new Error(`Cannot void batch with ${batch.quantity_reserved} reserved unit(s). Cancel reservations first.`);
            }

            const qty = batch.quantity_remaining;
            await tx.inventoryBatch.update({
                where: { id: batchId },
                data: { quantity_remaining: 0, quantity_reserved: 0, status: 'void' }
            });

            if (qty > 0) {
                const timestamp = new Date();
                await tx.inventoryTransaction.create({
                    data: {
                        product_variant_id: batch.product_variant_id,
                        batch_id: batch.id,
                        location_id: batch.location_id,
                        type: 'ADJUSTMENT',
                        quantity: qty,
                        reference_type: 'VOID',
                        reference_id: reason || 'void',
                        created_at: timestamp
                    }
                });

                const value = qty * Number(batch.unit_cost);
                const je = await tx.journalEntry.create({
                    data: {
                        date: timestamp,
                        description: `Voided batch ${batchId} — ${reason || 'no reason'}`,
                        reference_type: 'VOID',
                        reference_id: batchId
                    }
                });
                await tx.journalEntryItem.createMany({
                    data: [
                        { journal_entry_id: je.id, account_name: 'Inventory Shrinkage', debit: value, credit: 0 },
                        { journal_entry_id: je.id, account_name: 'Inventory', debit: 0, credit: value }
                    ]
                });
            }

            return { success: true };
        });

        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- BOUTIQUE QUICK SALE (DIRECT INVOICING) ---
app.post('/api/orders', authenticate, async (req, res) => {
    const { customerId, items, costMethod = 'FIFO' } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const orderId = uuidv4();
            const timestamp = new Date();
            let totalOrderAmount = 0;
            let totalCOGS = 0;

            await tx.order.create({ data: { id: orderId, customer_id: customerId, status: 'completed', total_amount: 0, created_at: timestamp } });

            for (const item of items) {
                const orderItemId = uuidv4();
                const variant = await tx.variant.findUnique({ where: { id: item.variantId }, include: { product: true } });
                const price = Number(item.price ?? variant?.selling_price ?? variant?.product?.selling_price ?? 0);

                await tx.orderItem.create({ data: { id: orderItemId, order_id: orderId, product_variant_id: item.variantId, quantity: item.quantity, price_at_time: price, cost_at_time: 0 } });

                const batches = await tx.inventoryBatch.findMany({
                    where: { product_variant_id: item.variantId, quantity_remaining: { gt: 0 }, OR: [{ status: 'active' }, { status: null }] },
                    orderBy: { purchase_date: costMethod === 'LIFO' ? 'desc' : 'asc' }
                });
                let rem = item.quantity;
                let itemCOGS = 0;

                for (const b of batches) {
                    if (rem <= 0) break;
                    const avail = b.quantity_remaining - (b.quantity_reserved || 0);
                    if (avail <= 0) continue;
                    const taking = Math.min(avail, rem);

                    await tx.inventoryBatch.update({ where: { id: b.id }, data: { quantity_remaining: { decrement: taking } } });
                    await tx.orderItemBatch.create({ data: { order_item_id: orderItemId, batch_id: b.id, quantity: taking, cost_at_time: b.unit_cost } });
                    await tx.inventoryTransaction.create({ data: { product_variant_id: item.variantId, batch_id: b.id, location_id: b.location_id, type: 'OUT', quantity: taking, reference_type: 'SALE', reference_id: orderId, created_at: timestamp } });

                    itemCOGS += (taking * Number(b.unit_cost));
                    rem -= taking;
                }
                if (rem > 0) throw new Error(`Insufficient stock for ${variant?.sku}`);

                await tx.orderItem.update({ where: { id: orderItemId }, data: { cost_at_time: itemCOGS / item.quantity } });
                totalCOGS += itemCOGS;
                totalOrderAmount += (item.quantity * price);
            }

            await tx.order.update({ where: { id: orderId }, data: { total_amount: totalOrderAmount } });
            await tx.invoice.create({ data: { customer_id: customerId, order_id: orderId, total_amount: totalOrderAmount, paid_amount: totalOrderAmount, status: 'paid' } });

            const je = await tx.journalEntry.create({ data: { date: timestamp, description: `Boutique Quick Sale - ${customerId}`, reference_type: 'SALE', reference_id: orderId } });
            await tx.journalEntryItem.createMany({
                data: [
                    { journal_entry_id: je.id, account_name: 'Cash', debit: totalOrderAmount, credit: 0 },
                    { journal_entry_id: je.id, account_name: 'Revenue', debit: 0, credit: totalOrderAmount },
                    { journal_entry_id: je.id, account_name: 'COGS', debit: totalCOGS, credit: 0 },
                    { journal_entry_id: je.id, account_name: 'Inventory', debit: 0, credit: totalCOGS }
                ]
            });
            return { orderId, totalOrderAmount };
        });
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`ERP Backend listening on 0.0.0.0:${PORT}`);
});

export default app;
