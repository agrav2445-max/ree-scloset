
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000/api';

const getHeaders = () => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    // Prefer live tokens from localStorage (works even before Zustand rehydrates)
    let token: string | null =
        localStorage.getItem('chic-closet-token') ||
        null;

    if (!token) {
        const erpStorage = localStorage.getItem('rina-atelier-erp-v2');
        if (erpStorage) {
            try {
                const parsed = JSON.parse(erpStorage);
                if (parsed.state?.token) token = parsed.state.token;
            } catch { /* ignore */ }
        }
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
};

const parseError = async (response: Response) => {
    try {
        const data = await response.json();
        if (data?.error) return String(data.error);
    } catch {
        // ignore non-JSON bodies
    }
    return `API request failed (${response.status})`;
};

export const api = {
    get: async (endpoint: string) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error(await parseError(response));
        return response.json();
    },
    post: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(await parseError(response));
        return response.json();
    },
    put: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(await parseError(response));
        return response.json();
    },
    patch: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error(await parseError(response));
        return response.json();
    },
    delete: async (endpoint: string) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) throw new Error(await parseError(response));
        return response.json();
    }
};
