export function parseJwt(token: string): { exp?: number; id?: string; type?: string; role?: string } | null {
    try {
        const part = token.split(".")[1];
        if (!part) return null;
        const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
        return JSON.parse(json);
    } catch {
        return null;
    }
}

export function tokenExpiresAt(token: string | null | undefined): Date | null {
    if (!token) return null;
    const payload = parseJwt(token);
    if (!payload?.exp) return null;
    return new Date(payload.exp * 1000);
}

export function isTokenExpired(token: string | null | undefined): boolean {
    const exp = tokenExpiresAt(token);
    if (!exp) return !token;
    return Date.now() >= exp.getTime() - 15_000;
}

export function formatSessionTime(value: string | Date | null | undefined) {
    if (!value) return "—";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}
