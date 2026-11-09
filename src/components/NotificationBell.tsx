import { useState } from "react";
import { Bell } from "lucide-react";
import { useStaffNotifications, type StaffNotification } from "@/hooks/use-staff-notifications";
import { Button } from "@/components/ui/button";

const typeDot: Record<StaffNotification["type"], string> = {
    reservation: "bg-amber-500",
    payment: "bg-emerald-500",
    sale: "bg-teal-500",
    cancel: "bg-rose-500",
    stock: "bg-blue-500",
    info: "bg-gray-400",
};

function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationBell({ enabled = true }: { enabled?: boolean }) {
    const { items, unread, connected, markAllRead, markRead, clearAll, enableBrowserPush } =
        useStaffNotifications(enabled);
    const [open, setOpen] = useState(false);

    if (!enabled) return null;

    const openPanel = () => {
        markAllRead();
        setOpen(true);
    };

    return (
        <div className="relative">
            <button
                type="button"
                className="relative text-gray-500 hover:text-primary transition-colors"
                onClick={() => (open ? setOpen(false) : openPanel())}
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-0.5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                        {unread > 9 ? "9+" : unread}
                    </span>
                )}
                <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-white ${
                        connected ? "bg-emerald-500" : "bg-gray-300"
                    }`}
                    title={connected ? "Live" : "Reconnecting…"}
                />
            </button>

            {open && (
                <>
                    <button
                        type="button"
                        className="fixed inset-0 z-40 cursor-default"
                        aria-label="Close notifications"
                        onClick={() => setOpen(false)}
                    />
                    <div className="absolute right-0 mt-3 w-80 max-h-[28rem] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl z-50">
                        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-bold text-gray-900">Notifications</p>
                                <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                                    {connected ? "Live" : "Connecting…"}
                                </p>
                            </div>
                            <div className="flex items-center gap-1">
                                {items.length > 0 && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 text-[10px] uppercase font-bold tracking-widest text-gray-400"
                                        onClick={() => {
                                            clearAll();
                                            setOpen(false);
                                        }}
                                    >
                                        Clear
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 text-[10px] uppercase font-bold tracking-widest"
                                    onClick={() => enableBrowserPush()}
                                >
                                    Desktop
                                </Button>
                            </div>
                        </div>
                        <div className="overflow-y-auto max-h-80">
                            {items.length === 0 ? (
                                <p className="text-center text-sm text-gray-400 py-10 italic">No alerts yet</p>
                            ) : (
                                items.map((n) => (
                                    <button
                                        key={n.id}
                                        type="button"
                                        onClick={() => markRead(n.id)}
                                        className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50/80 transition-colors ${
                                            n.read ? "opacity-70" : "bg-primary/[0.03]"
                                        }`}
                                    >
                                        <div className="flex items-start gap-2.5">
                                            <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${typeDot[n.type]}`} />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-xs font-bold text-gray-900 truncate">{n.title}</p>
                                                    <span className="text-[9px] text-gray-400 shrink-0">{timeAgo(n.createdAt)}</span>
                                                </div>
                                                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug line-clamp-2">{n.body}</p>
                                            </div>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
