/**
 * User State Store
 * Manages authenticated user state
 */

import { create } from 'zustand';
import type { User } from '@/lib/types';

interface UserStore {
    // State
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Actions
    setUser: (user: User | null) => void;
    updateUser: (updates: Partial<User>) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    setUser: (user) => set({
        user,
        isAuthenticated: !!user,
        isLoading: false,
    }),

    updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
    })),

    setLoading: (loading) => set({ isLoading: loading }),

    logout: () => set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
    }),
}));
