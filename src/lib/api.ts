
const API_URL = 'http://localhost:5000/api';

const getHeaders = () => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    // Check localStorage for the zustand state
    const erpStorage = localStorage.getItem('rina-atelier-erp-v2');
    const authStorage = localStorage.getItem('chic-closet-auth');

    let token: string | null = null;

    if (erpStorage) {
        try {
            const parsed = JSON.parse(erpStorage);
            if (parsed.state?.token) token = parsed.state.token;
        } catch (e) { }
    }

    if (!token && authStorage) {
        try {
            const parsed = JSON.parse(authStorage);
            if (parsed.state?.currentUser?.id) {
                // Customer token is actually in chic-closet-token in localStorage based on store logic
                token = localStorage.getItem('chic-closet-token');
            }
        } catch (e) { }
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
};

export const api = {
    get: async (endpoint: string) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },
    post: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },
    put: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },
    patch: async (endpoint: string, data: any) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },
    delete: async (endpoint: string) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    }
};
