const configuredApi = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");

/** Same-origin `/api` on Vercel (see vercel.json). Override with VITE_API_URL for a remote API. */
export const API_URL = configuredApi || "/api";

const API_ORIGIN = configuredApi ? configuredApi.replace(/\/api\/?$/, "") : "";

/** Prefer same-origin /uploads so Vite proxy serves files (avoids WebGL CORS crashes). */
function toSameOriginUpload(absoluteUrl: string): string {
    try {
        const u = new URL(absoluteUrl);
        if (u.pathname.startsWith("/uploads")) return u.pathname;
    } catch {
        /* ignore */
    }
    return absoluteUrl;
}

/** Resolve product/upload paths so storefront can load backend /uploads files. */
export function mediaUrl(path?: string | null): string {
    if (!path) return "/placeholder.svg";
    if (path.startsWith("data:") || path.startsWith("blob:")) {
        return path;
    }
    if (path.startsWith("http://") || path.startsWith("https://")) {
        // Rewrite API upload URLs to relative so Three.js textures load same-origin
        if (path.includes("/uploads/")) return toSameOriginUpload(path);
        return path;
    }
    if (path.startsWith("/uploads")) {
        // Relative path → Vite / production reverse-proxy (same origin)
        return path;
    }
    return path;
}

export function mediaUrls(paths?: string[] | null): string[] {
    if (!paths?.length) return ["/placeholder.svg"];
    return paths.map((p) => mediaUrl(p));
}

/** Absolute API origin for rare cases that need it (e.g. server-side). */
export { API_ORIGIN };
