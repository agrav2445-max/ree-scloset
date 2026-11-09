import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';
import { isTokenExpired, tokenExpiresAt } from '../lib/auth-token';

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    username?: string;
    role: string;
    address?: string;
    created_at: string;
}

interface AuthState {
    currentUser: User | null;
    users: User[];
    lastLoginAt: string | null;
    sessionExpiresAt: string | null;

    register: (name: string, email: string, phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
    login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    clearExpiredSession: () => boolean;
    updateProfile: (data: Partial<Omit<User, 'id' | 'created_at'>>) => void;
    updateUserRole: (id: string, role: string) => void;
    deleteUser: (id: string) => Promise<void>;
    fetchUsers: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            currentUser: null,
            users: [],
            lastLoginAt: null,
            sessionExpiresAt: null,

            fetchUsers: async () => {
                try {
                    const users = await api.get('/users');
                    set({ users });
                } catch (error) {
                    console.error("Failed to fetch users");
                }
            },

            register: async (name, email, phone, password) => {
                try {
                    const { user, token } = await api.post('/auth/register', { name, email, phone, password });
                    localStorage.setItem('chic-closet-token', token);
                    set({
                        currentUser: user,
                        lastLoginAt: new Date().toISOString(),
                        sessionExpiresAt: tokenExpiresAt(token)?.toISOString() || null,
                    });
                    import('./use-erp-store').then(({ useERPStore }) => {
                        useERPStore.getState().fetchERPState();
                    });
                    return { success: true };
                } catch (err: any) {
                    return { success: false, error: err.message || 'Registration failed' };
                }
            },

            login: async (identifier, password) => {
                try {
                    const { user, token } = await api.post('/auth/login', { username: identifier.trim(), password });
                    localStorage.setItem('chic-closet-token', token);
                    set({
                        currentUser: user,
                        lastLoginAt: new Date().toISOString(),
                        sessionExpiresAt: tokenExpiresAt(token)?.toISOString() || null,
                    });
                    const { useERPStore } = await import('./use-erp-store');
                    useERPStore.getState().fetchERPState();
                    if (user.role === 'admin') {
                        get().fetchUsers();
                    }
                    return { success: true };
                } catch (err: any) {
                    return { success: false, error: err.message || 'Invalid credentials or login failed.' };
                }
            },

            logout: () => {
                set({ currentUser: null, users: [], lastLoginAt: null, sessionExpiresAt: null });
                localStorage.removeItem('chic-closet-token');
                import('./use-erp-store').then(({ useERPStore }) => {
                    useERPStore.getState().fetchERPState();
                });
            },

            clearExpiredSession: () => {
                const token = localStorage.getItem('chic-closet-token');
                if (get().currentUser && isTokenExpired(token)) {
                    get().logout();
                    return true;
                }
                return false;
            },

            updateProfile: (data) => {
                const { currentUser, users } = get();
                if (!currentUser) return;
                const updatedUser = { ...currentUser, ...data };
                set({
                    currentUser: updatedUser,
                    users: users.map(u => u.id === currentUser.id ? { ...u, ...data } : u),
                });
            },
            updateUserRole: async (id, role) => {
                try {
                    await api.put(`/users/${id}`, { role });
                    await get().fetchUsers();
                    const { currentUser } = get();
                    if (currentUser?.id === id) {
                        set({ currentUser: { ...currentUser, role } });
                    }
                } catch (error) {
                    console.error("Failed to update user role");
                    throw error;
                }
            },
            deleteUser: async (id) => {
                try {
                    await api.delete(`/users/${id}`);
                    set(state => ({
                        users: state.users.filter(u => u.id !== id),
                        currentUser: state.currentUser?.id === id ? null : state.currentUser
                    }));
                } catch (error: any) {
                    console.error("Failed to delete user", error);
                    throw error;
                }
            },
        }),
        { name: 'chic-closet-auth' }
    )
);
