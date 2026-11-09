import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

export type StaffNotification = {
    id: string;
    type: 'reservation' | 'payment' | 'sale' | 'cancel' | 'stock' | 'info';
    title: string;
    body: string;
    createdAt: string;
    meta?: Record<string, unknown>;
};

type Client = {
    id: string;
    res: Response;
};

const clients = new Map<string, Client>();
const recent: StaffNotification[] = [];
const RECENT_LIMIT = 40;

export function publishNotification(
    partial: Omit<StaffNotification, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
) {
    const note: StaffNotification = {
        id: partial.id || uuidv4(),
        type: partial.type,
        title: partial.title,
        body: partial.body,
        createdAt: partial.createdAt || new Date().toISOString(),
        meta: partial.meta,
    };

    recent.unshift(note);
    if (recent.length > RECENT_LIMIT) recent.length = RECENT_LIMIT;

    const payload = `data: ${JSON.stringify(note)}\n\n`;
    for (const client of clients.values()) {
        try {
            client.res.write(payload);
        } catch {
            clients.delete(client.id);
        }
    }

    return note;
}

export function getRecentNotifications(limit = 20) {
    return recent.slice(0, limit);
}

export function addNotificationClient(res: Response) {
    const id = uuidv4();
    clients.set(id, { id, res });

    // Catch-up handshake
    res.write(
        `data: ${JSON.stringify({
            id: 'hello',
            type: 'info',
            title: 'Connected',
            body: 'Live notifications on',
            createdAt: new Date().toISOString(),
            meta: { hello: true },
        })}\n\n`
    );

    const heartbeat = setInterval(() => {
        try {
            res.write(`: ping\n\n`);
        } catch {
            clearInterval(heartbeat);
            clients.delete(id);
        }
    }, 25000);

    res.on('close', () => {
        clearInterval(heartbeat);
        clients.delete(id);
    });

    return id;
}
