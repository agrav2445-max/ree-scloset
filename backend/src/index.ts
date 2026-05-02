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

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'rina-secret-key-12345';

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

        const extension = matches[1];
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

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- HEALTH CHECK ---
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- AUTHENTICATION (STAFF) ---
app.post('/api/auth/staff-login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const employee = await prisma.employee.findFirst({
            where: {
                OR: [
                    { username: String(username) },
                    { email: String(username) }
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
        res.status(201).json({ user, token });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body; // username can be email
    try {
        const user = await prisma.user.findFirst({
            where: {
                OR: [{ email: String(username) }, { username: String(username) }]
            }
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, role: user.role, type: 'customer' }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ user, token });
    } catch (error: any) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// --- USER MANAGEMENT ---
app.get('/api/users', authenticate, async (req, res) => {
    const users = await prisma.user.findMany();
    res.json(users);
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

app.get('/api/products', async (req, res) => {
    const products = await prisma.product.findMany({ include: { variants: true } });
    res.json(products);
});

app.post('/api/products', authenticate, async (req, res) => {
    const data = req.body;
    try {
        if (data.image) {
            data.image = saveImage(data.image);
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
        await prisma.product.delete({ where: { id: String(id) } });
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

            const delta = (type === 'damage' || type === 'loss') ? -Math.abs(Number(quantity)) : Math.abs(Number(quantity));
            const newQty = Math.max(0, batch.quantity_remaining + delta);
            const actualDelta = newQty - batch.quantity_remaining;

            const updatedBatch = await tx.inventoryBatch.update({
                where: { id: String(batchId) },
                data: { quantity_remaining: newQty }
            });

            const timestamp = new Date();
            await tx.inventoryTransaction.create({
                data: {
                    product_variant_id: batch.product_variant_id,
                    batch_id: String(batchId),
                    location_id: batch.location_id,
                    type: actualDelta > 0 ? 'IN' : 'OUT',
                    quantity: Math.abs(actualDelta),
                    reference_type: type.toUpperCase(),
                    reference_id: String(batchId),
                    created_at: timestamp
                }
            });

            if ((type === 'damage' || type === 'loss') && actualDelta !== 0) {
                const lossValue = Math.abs(actualDelta) * Number(batch.unit_cost);
                const journalEntry = await tx.journalEntry.create({
                    data: {
                        date: timestamp,
                        description: `Stock adjustment (${type}) - ${reason}`,
                        reference_type: 'ADJUSTMENT',
                        reference_id: String(batchId)
                    }
                });
                await tx.journalEntryItem.createMany({
                    data: [
                        { journal_entry_id: journalEntry.id, account_name: `${type.charAt(0).toUpperCase() + type.slice(1)} Expense`, debit: lossValue, credit: 0 },
                        { journal_entry_id: journalEntry.id, account_name: 'Inventory', debit: 0, credit: lossValue }
                    ]
                });
            }
            return updatedBatch;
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
    // PUBLIC API (for customers)
    try {
        const data = req.body;
        const resv = await prisma.reservation.create({
            data: { ...data, status: 'pending' }
        });
        res.status(201).json(resv);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/prepayments', authenticate, async (req, res) => {
    const { id, amount, method } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.findUnique({ where: { id: String(id) } });
            if (!reservation) throw new Error("Reservation not found");

            const currentPrepayment = Number(reservation.prepayment_amount || 0);
            const newPrepayment = currentPrepayment + Number(amount);

            let newStatus = reservation.status;
            if (reservation.status === 'pending') {
                newStatus = 'confirmed_prepaid';
            }

            const updated = await tx.reservation.update({
                where: { id: String(id) },
                data: {
                    prepayment_amount: newPrepayment,
                    status: newStatus
                }
            });

            const timestamp = new Date();
            const journalEntry = await tx.journalEntry.create({
                data: { date: timestamp, description: `Prepayment received (${method}) for Reservation ${id}`, reference_type: 'PREPAYMENT', reference_id: id }
            });

            await tx.journalEntryItem.createMany({
                data: [
                    { journal_entry_id: journalEntry.id, account_name: 'Cash', debit: Number(amount), credit: 0 },
                    { journal_entry_id: journalEntry.id, account_name: 'Customer Deposits', debit: 0, credit: Number(amount) }
                ]
            });

            return updated;
        });
        res.json(result);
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
    const { status, prepayment } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const reservation = await tx.reservation.findUnique({ where: { id: String(id) } });
            if (!reservation) throw new Error("Reservation not found");

            const prevStatus = reservation.status;
            const updated = await tx.reservation.update({
                where: { id: String(id) },
                data: {
                    status,
                    prepayment_amount: prepayment !== undefined ? Number(prepayment) : reservation.prepayment_amount
                }
            });

            // Logic to lock/release stock based on status changes
            if (status === 'reserved' && prevStatus !== 'reserved') {
                const batches = await tx.inventoryBatch.findMany({
                    where: { product_variant_id: reservation.product_variant_id, quantity_remaining: { gt: 0 } },
                    orderBy: { purchase_date: 'asc' }
                });
                let needed = 1;
                const reservedRecords = [];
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
                await tx.reservation.update({
                    where: { id: String(id) },
                    data: { reserved_batches: reservedRecords }
                });
            } else if ((status === 'cancelled' || status === 'expired') && prevStatus === 'reserved') {
                const records = (reservation.reserved_batches as any[]) || [];
                for (const r of records) {
                    await tx.inventoryBatch.update({
                        where: { id: r.batch_id },
                        data: { quantity_reserved: { decrement: r.quantity } }
                    });
                }
            } else if ((status === 'completed' || status === 'confirmed_paid_fully') && prevStatus !== 'completed' && prevStatus !== 'confirmed_paid_fully' && prevStatus !== 'cancelled' && prevStatus !== 'expired') {
                // Convert to final sale
                let reservedBatches = (reservation.reserved_batches as any[]) || [];
                const variantId = reservation.product_variant_id;

                if (reservedBatches.length === 0) {
                    // Need to find available batches and reserve them right now
                    const batches = await tx.inventoryBatch.findMany({
                        where: { product_variant_id: variantId, quantity_remaining: { gt: 0 } },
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

                const variant = await tx.variant.findUnique({
                    where: { id: variantId },
                    include: { product: true }
                });
                const priceAtTime = Number(variant?.selling_price || variant?.product?.selling_price || 0);
                const totalRevenue = priceAtTime * (reservedBatches[0]?.quantity || 1);

                await tx.order.create({
                    data: { id: orderId, customer_id: reservation.customer_name, status: 'completed', total_amount: totalRevenue, created_at: timestamp }
                });

                const orderItemId = uuidv4();
                await tx.orderItem.create({
                    data: { id: orderItemId, order_id: orderId, product_variant_id: variantId, quantity: reservedBatches[0]?.quantity || 1, price_at_time: priceAtTime, cost_at_time: 0 }
                });

                for (const rb of reservedBatches) {
                    const batch = await tx.inventoryBatch.findUnique({ where: { id: rb.batch_id } });
                    if (batch) {
                        const decrementReserved = prevStatus === 'reserved' ? rb.quantity : 0;
                        await tx.inventoryBatch.update({
                            where: { id: rb.batch_id },
                            data: { quantity_remaining: { decrement: rb.quantity }, quantity_reserved: { decrement: decrementReserved } }
                        });
                        totalCOGS += (rb.quantity * Number(batch.unit_cost));
                        await tx.orderItemBatch.create({
                            data: { order_item_id: orderItemId, batch_id: batch.id, quantity: rb.quantity, cost_at_time: batch.unit_cost }
                        });
                    }
                }

                await tx.orderItem.update({ where: { id: orderItemId }, data: { cost_at_time: totalCOGS / (reservedBatches[0]?.quantity || 1) } });

                const prepaymentAmount = Number(reservation.prepayment_amount || 0);

                await tx.invoice.create({
                    data: {
                        customer_id: reservation.customer_name,
                        order_id: orderId,
                        total_amount: totalRevenue,
                        paid_amount: prepaymentAmount,
                        status: prepaymentAmount >= totalRevenue ? 'paid' : (prepaymentAmount > 0 ? 'partial' : 'unpaid')
                    }
                });

                // J. Entries for Sale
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
                    jeItems.push({ journal_entry_id: journalEntry.id, account_name: 'Customer Deposits', debit: prepaymentAmount, credit: 0 });
                    jeItems.push({ journal_entry_id: journalEntry.id, account_name: 'Accounts Receivable', debit: 0, credit: prepaymentAmount });
                }

                await tx.journalEntryItem.createMany({ data: jeItems });
            }

            return updated;
        });
        res.json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// --- STAFF & TASKS (PROTECTED) ---
app.get('/api/employees', authenticate, async (req, res) => {
    const list = await prisma.employee.findMany();
    res.json(list);
});

app.post('/api/employees', authenticate, async (req, res) => {
    try {
        const data = req.body;
        if (data.password) data.password = await bcrypt.hash(data.password, 10);
        const emp = await prisma.employee.create({ data });
        res.json(emp);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

app.patch('/api/employees/:id', authenticate, async (req, res) => {
    const { id } = req.params;
    try {
        const data = req.body;
        if (data.password) data.password = await bcrypt.hash(data.password, 10);
        const updated = await prisma.employee.update({ where: { id: String(id) }, data });
        res.json(updated);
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
        res.json({ products, variants, batches, transactions, categories, brands, locations, reservations, journalEntries, employees, orders, invoices, payments, tasks });
    } catch (error) {
        console.error("Bulk fetch error:", error);
        res.status(500).json({ error: 'Failed to fetch ERP state' });
    }
});

// --- BOUTIQUE QUICK SALE (DIRECT INVOICING) ---
app.post('/api/orders', authenticate, async (req, res) => {
    const { customerId, items } = req.body;
    try {
        const result = await prisma.$transaction(async (tx) => {
            const orderId = uuidv4();
            const timestamp = new Date();
            let totalOrderAmount = 0;
            let totalCOGS = 0;

            const order = await tx.order.create({ data: { id: orderId, customer_id: customerId, status: 'completed', total_amount: 0, created_at: timestamp } });

            for (const item of items) {
                const orderItemId = uuidv4();
                const variant = await tx.variant.findUnique({ where: { id: item.variantId }, include: { product: true } });
                const price = Number(variant?.selling_price || variant?.product?.selling_price || 0);

                const orderItem = await tx.orderItem.create({ data: { id: orderItemId, order_id: orderId, product_variant_id: item.variantId, quantity: item.quantity, price_at_time: price, cost_at_time: 0 } });

                const batches = await tx.inventoryBatch.findMany({ where: { product_variant_id: item.variantId, quantity_remaining: { gt: 0 } }, orderBy: { purchase_date: 'asc' } });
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

app.listen(PORT, () => {
    console.log(`🚀 ERP Backend running on http://localhost:${PORT}`);
});
