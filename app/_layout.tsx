/**
 * EchoLink Root Layout
 * 
 * Handles app initialization, auth state, and theme configuration
 */

import { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useUserStore } from '@/stores';
import { supabase } from '@/lib/supabase';
import { colors } from '@/lib/theme';

// Keep splash screen visible while we check auth
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const router = useRouter();
    const segments = useSegments();
    const { user, isLoading, setUser, setLoading } = useUserStore();
    const [appIsReady, setAppIsReady] = useState(false);

    // Initialize auth state
    useEffect(() => {
        async function initializeAuth() {
            try {
                // Check for existing session
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user) {
                    setUser({
                        id: session.user.id,
                        username: session.user.email?.split('@')[0] || 'user',
                        displayName: session.user.user_metadata?.display_name || 'User',
                        avatarUrl: session.user.user_metadata?.avatar_url,
                        status: 'online',
                        createdAt: session.user.created_at,
                        lastSeenAt: new Date().toISOString(),
                    });
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.error('Auth initialization error:', error);
                setUser(null);
            } finally {
                setAppIsReady(true);
            }
        }

        initializeAuth();

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (event === 'SIGNED_IN' && session?.user) {
                    setUser({
                        id: session.user.id,
                        username: session.user.email?.split('@')[0] || 'user',
                        displayName: session.user.user_metadata?.display_name || 'User',
                        avatarUrl: session.user.user_metadata?.avatar_url,
                        status: 'online',
                        createdAt: session.user.created_at,
                        lastSeenAt: new Date().toISOString(),
                    });
                } else if (event === 'SIGNED_OUT') {
                    setUser(null);
                }
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, [setUser, setLoading]);

    // Handle routing based on auth state
    useEffect(() => {
        if (!appIsReady) return;

        const inAuthGroup = segments[0] === '(auth)';
        const isAuthenticated = !!user;

        if (!isAuthenticated && !inAuthGroup) {
            // Redirect to login if not authenticated
            router.replace('/(auth)/login');
        } else if (isAuthenticated && inAuthGroup) {
            // Redirect to main app if authenticated
            router.replace('/(tabs)/dial');
        }
    }, [user, segments, appIsReady, router]);

    // Hide splash screen when ready
    const onLayoutRootView = useCallback(async () => {
        if (appIsReady) {
            await SplashScreen.hideAsync();
        }
    }, [appIsReady]);

    if (!appIsReady) {
        return null;
    }

    return (
        <GestureHandlerRootView style={styles.container} onLayout={onLayoutRootView}>
            <SafeAreaProvider>
                <StatusBar style="light" />
                <Stack
                    screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: colors.background.primary },
                        animation: 'slide_from_right',
                    }}
                >
                    <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
                    <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
                    <Stack.Screen
                        name="channel/[id]"
                        options={{
                            animation: 'slide_from_bottom',
                            presentation: 'modal',
                        }}
                    />
                    <Stack.Screen
                        name="overlay/squad"
                        options={{
                            animation: 'fade',
                            presentation: 'transparentModal',
                        }}
                    />
                </Stack>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
});
