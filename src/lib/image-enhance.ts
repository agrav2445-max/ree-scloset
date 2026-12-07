/**
 * Optional free client-side background removal (@imgly/background-removal).
 * Models load from IMG.LY’s CDN (no paid API key).
 */

export type PrepareImageOptions = {
    enhance?: boolean;
    jpegQuality?: number;
    onProgress?: (message: string) => void;
};

export class ImageEnhanceError extends Error {
    constructor(message: string, public cause?: unknown) {
        super(message);
        this.name = "ImageEnhanceError";
    }
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Could not load image"));
        img.src = src;
    });
}

function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
    });
}

async function resizeToDataUrl(
    source: CanvasImageSource,
    width: number,
    height: number,
    asPng: boolean,
    jpegQuality = 0.7
): Promise<string> {
    const maxDim = 1200;
    let w = width;
    let h = height;
    if (w > maxDim || h > maxDim) {
        if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
        } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
        }
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    if (asPng) {
        ctx.clearRect(0, 0, w, h);
    } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(source, 0, 0, w, h);
    return asPng ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", jpegQuality);
}

/** Official IMG.LY data CDN for @imgly/background-removal@1.7.0 */
const MODEL_PUBLIC_PATH =
    "https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/";

async function removeBackgroundBlob(
    file: Blob,
    onProgress?: (message: string) => void
): Promise<Blob> {
    const { removeBackground } = await import("@imgly/background-removal");

    return removeBackground(file, {
        publicPath: MODEL_PUBLIC_PATH,
        debug: false,
        // Smaller quantized model — faster first download
        model: "isnet_quint8",
        device: "cpu",
        proxyToWorker: false,
        output: {
            format: "image/png",
            quality: 0.85,
        },
        progress: (key, current, total) => {
            if (!total) return;
            const pct = Math.min(100, Math.round((current / total) * 100));
            onProgress?.(`Loading enhance model: ${key} (${pct}%)`);
        },
    });
}

/**
 * Prepare one product image for upload.
 * When enhance=true, MUST succeed at background removal or throw (no silent original).
 */
export async function prepareProductImage(
    file: File,
    options: PrepareImageOptions = {}
): Promise<string> {
    const { enhance = false, jpegQuality = 0.65, onProgress } = options;

    if (!file?.type?.startsWith("image/")) {
        throw new Error("Not an image file");
    }

    if (enhance) {
        onProgress?.("Starting free background removal…");
        try {
            const cutout = await removeBackgroundBlob(file, onProgress);
            if (!cutout || cutout.size < 100) {
                throw new Error("Enhance returned an empty image");
            }
            onProgress?.("Saving enhanced PNG…");
            const url = URL.createObjectURL(cutout);
            try {
                const img = await loadImage(url);
                const dataUrl = await resizeToDataUrl(img, img.width, img.height, true);
                if (!dataUrl.startsWith("data:image/png")) {
                    throw new Error("Enhanced output was not PNG");
                }
                return dataUrl;
            } finally {
                URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error("Background removal failed:", err);
            const detail = err instanceof Error ? err.message : String(err);
            throw new ImageEnhanceError(
                `Could not enhance image: ${detail}. Check your network (model downloads once), then retry.`,
                err
            );
        }
    }

    onProgress?.("Compressing…");
    const dataUrl = await fileToDataUrl(file);
    const img = await loadImage(dataUrl);
    return resizeToDataUrl(img, img.width, img.height, false, jpegQuality);
}

export async function prepareProductImages(
    files: File[],
    options: PrepareImageOptions = {}
): Promise<string[]> {
    const valid = files.filter((f) => f && f.name && f.size > 0);
    if (!valid.length) return [];

    const out: string[] = [];
    for (let i = 0; i < valid.length; i++) {
        options.onProgress?.(
            options.enhance
                ? `Enhancing image ${i + 1} of ${valid.length}…`
                : `Processing image ${i + 1} of ${valid.length}…`
        );
        out.push(await prepareProductImage(valid[i], options));
    }
    return out;
}

const STUDIO_CREAM = "#f4efe8";
const cutoutCache = new Map<string, Promise<string>>();

/** Isolate the subject and place it on a Meshki-style cream studio. */
export function studioCutout(src: string): Promise<string> {
    const hit = cutoutCache.get(src);
    if (hit) return hit;

    const job = (async () => {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`Could not fetch look (${res.status})`);
        const blob = await res.blob();
        const cutout = await removeBackgroundBlob(blob);
        const objectUrl = URL.createObjectURL(cutout);
        try {
            const img = await loadImage(objectUrl);
            const maxDim = 900;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
                if (w > h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas unavailable");
            ctx.fillStyle = STUDIO_CREAM;
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            return canvas.toDataURL("image/png");
        } finally {
            URL.revokeObjectURL(objectUrl);
        }
    })();

    cutoutCache.set(src, job);
    job.catch(() => cutoutCache.delete(src));
    return job;
}
