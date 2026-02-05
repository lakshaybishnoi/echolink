/**
 * Auth Layout
 * Layout for authentication screens (login, signup)
 */

import { Stack } from 'expo-router';
import { colors } from '@/lib/theme';

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background.primary },
                animation: 'slide_from_right',
            }}
        >
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
        </Stack>
    );
}
