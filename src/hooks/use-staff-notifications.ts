import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { API_URL } from "@/lib/media";
import { useERPStore } from "@/hooks/use-erp-store";

export type StaffNotification = {
    id: string;
    type: "reservation" | "payment" | "sale" | "cancel" | "stock" | "info";
    title: string;
    body: string;
    createdAt: string;
    meta?: Record<string, unknown>;
    read?: boolean;
};

const READ_KEY = "rina-staff-notif-read";
const DISMISS_KEY = "rina-staff-notif-dismissed";

function getToken(): string | null {
    return (
        localStorage.getItem("chic-closet-token") ||
        (() => {
            try {
                const raw = localStorage.getItem("rina-atelier-erp-v2");
                if (!raw) return null;
                return JSON.parse(raw)?.state?.token || null;
            } catch {
                return null;
            }
        })()
    );
}

function loadIdSet(key: string): Set<string> {
    try {
        const raw = sessionStorage.getItem(key);
        if (!raw) return new Set();
        const arr = JSON.parse(raw);
        return new Set(Array.isArray(arr) ? arr.map(String) : []);
    } catch {
        return new Set();
    }
}

function saveIdSet(key: string, set: Set<string>) {
    try {
        sessionStorage.setItem(key, JSON.stringify([...set].slice(0, 200)));
    } catch {
        /* ignore quota */
    }
}

function playChime() {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.value = 0.03;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
        osc.stop(ctx.currentTime + 0.26);
    } catch {
        /* ignore autoplay blocks */
    }
}

export function useStaffNotifications(enabled: boolean) {
    const fetchERPState = useERPStore((s) => s.fetchERPState);
    const fetchRef = useRef(fetchERPState);
    fetchRef.current = fetchERPState;

    const [items, setItems] = useState<StaffNotification[]>([]);
    const [connected, setConnected] = useState(false);
    const seen = useRef(new Set<string>());
    const readIds = useRef<Set<string>>(loadIdSet(READ_KEY));
    const dismissedIds = useRef<Set<string>>(loadIdSet(DISMISS_KEY));

    const markAllRead = useCallback(() => {
        setItems((prev) => {
            prev.forEach((n) => readIds.current.add(n.id));
            saveIdSet(READ_KEY, readIds.current);
            return prev.map((n) => ({ ...n, read: true }));
        });
    }, []);

    const markRead = useCallback((id: string) => {
        readIds.current.add(id);
        saveIdSet(READ_KEY, readIds.current);
        setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }, []);

    const clearAll = useCallback(() => {
        setItems((prev) => {
            prev.forEach((n) => {
                dismissedIds.current.add(n.id);
                readIds.current.add(n.id);
            });
            saveIdSet(DISMISS_KEY, dismissedIds.current);
            saveIdSet(READ_KEY, readIds.current);
            return [];
        });
    }, []);

    useEffect(() => {
        if (!enabled) return;

        let es: EventSource | null = null;
        let closed = false;
        let retryTimer: ReturnType<typeof setTimeout> | undefined;

        const pushNote = (note: StaffNotification, announce: boolean) => {
            if (!note?.id) return;
            if (note.meta?.hello) {
                setConnected(true);
                return;
            }
            if (dismissedIds.current.has(note.id)) {
                seen.current.add(note.id);
                return;
            }
            if (seen.current.has(note.id)) return;
            seen.current.add(note.id);

            const alreadyRead = readIds.current.has(note.id) || note.read === true;
            // Live events are unread unless already opened/cleared this session
            const read = announce ? alreadyRead : true;

            if (read) readIds.current.add(note.id);

            setItems((prev) => {
                if (prev.some((p) => p.id === note.id)) return prev;
                return [{ ...note, read }, ...prev].slice(0, 40);
            });

            if (announce && !alreadyRead) {
                playChime();
                toast(note.title, { description: note.body });
                if (typeof Notification !== "undefined" && Notification.permission === "granted") {
                    try {
                        new Notification(note.title, { body: note.body, silent: true });
                    } catch {
                        /* ignore */
                    }
                }
                fetchRef.current();
            }
        };

        const loadRecent = async () => {
            const token = getToken();
            if (!token) return;
            try {
                const res = await fetch(`${API_URL}/notifications/recent`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (!res.ok) return;
                const list = (await res.json()) as StaffNotification[];
                // History: show quietly, already-read (no badge spam on refresh)
                list
                    .slice()
                    .reverse()
                    .forEach((n) => pushNote({ ...n, read: true }, false));
            } catch {
                /* ignore */
            }
        };

        const connect = () => {
            const token = getToken();
            if (!token || closed) return;

            es = new EventSource(`${API_URL}/notifications/stream?token=${encodeURIComponent(token)}`);

            es.onopen = () => setConnected(true);
            es.onerror = () => {
                setConnected(false);
                es?.close();
                if (!closed) retryTimer = setTimeout(connect, 4000);
            };
            es.onmessage = (ev) => {
                try {
                    const note = JSON.parse(ev.data) as StaffNotification;
                    pushNote(note, true);
                } catch {
                    /* ignore malformed */
                }
            };
        };

        loadRecent().then(connect);

        return () => {
            closed = true;
            setConnected(false);
            if (retryTimer) clearTimeout(retryTimer);
            es?.close();
        };
    }, [enabled]);

    const unread = items.filter((n) => !n.read).length;

    const enableBrowserPush = async () => {
        if (typeof Notification === "undefined") return false;
        const perm = await Notification.requestPermission();
        return perm === "granted";
    };

    return { items, unread, connected, markAllRead, markRead, clearAll, enableBrowserPush };
}
