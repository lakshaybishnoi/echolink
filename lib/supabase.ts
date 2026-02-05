/**
 * Supabase Client Configuration
 */

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { API, STORAGE_KEYS } from './constants';

// Custom storage adapter using SecureStore for sensitive data
const secureStorage = {
    getItem: async (key: string): Promise<string | null> => {
        try {
            return await SecureStore.getItemAsync(key);
        } catch {
            return null;
        }
    },
    setItem: async (key: string, value: string): Promise<void> => {
        try {
            await SecureStore.setItemAsync(key, value);
        } catch (error) {
            console.error('SecureStore setItem error:', error);
        }
    },
    removeItem: async (key: string): Promise<void> => {
        try {
            await SecureStore.deleteItemAsync(key);
        } catch (error) {
            console.error('SecureStore removeItem error:', error);
        }
    },
};

// Create Supabase client with secure storage
// Handle missing credentials gracefully for local development
const isSupabaseConfigured = API.SUPABASE_URL && API.SUPABASE_ANON_KEY && API.SUPABASE_URL !== 'your_supabase_url_here';

export const supabase = isSupabaseConfigured
    ? createClient(
        API.SUPABASE_URL,
        API.SUPABASE_ANON_KEY,
        {
            auth: {
                storage: secureStorage,
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: false,
            },
        }
    )
    : (() => {
        const createMock = (path: string): any => {
            const mock = (...args: any[]) => {
                console.warn(`[Supabase] Mock call to "${path}" because credentials are missing.`);
                return Promise.resolve({ data: { user: null, session: null }, error: null, session: null, user: null });
            };
            return new Proxy(mock, {
                get(_, prop) {
                    if (prop === 'then') return undefined; // For async/await
                    return createMock(`${path}.${String(prop)}`);
                }
            });
        };
        return createMock('supabase');
    })();

// Helper function to get current user
export async function getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
        console.error('Error getting user:', error);
        return null;
    }
    return user;
}

// Helper function to check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
}

export default supabase;
