/**
 * Connection Status Component
 * 
 * Shows current channel connection status
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useAnimatedStyle,
    withRepeat,
    withTiming,
    useSharedValue,
    withSequence,
} from 'react-native-reanimated';

import { colors, typography, spacing, radius } from '@/lib/theme';
import type { ConnectionState } from '@/services/voice';

interface ConnectionStatusProps {
    state: ConnectionState;
    channelName?: string;
    userCount?: number;
    onPress?: () => void;
    isMockMode?: boolean;
}

export const ConnectionStatus = React.memo(function ConnectionStatus({
    state,
    channelName,
    userCount = 0,
    onPress,
    isMockMode = false,
}: ConnectionStatusProps) {
    const pulseOpacity = useSharedValue(1);

    // Pulse animation for connecting state
    React.useEffect(() => {
        if (state === 'CONNECTING' || state === 'RECONNECTING') {
            pulseOpacity.value = withRepeat(
                withSequence(
                    withTiming(0.4, { duration: 500 }),
                    withTiming(1, { duration: 500 })
                ),
                -1,
                true
            );
        } else {
            pulseOpacity.value = withTiming(1);
        }
    }, [state, pulseOpacity]);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: pulseOpacity.value,
    }));

    const getStatusConfig = () => {
        switch (state) {
            case 'CONNECTED':
                return {
                    color: colors.voice.speaking,
                    icon: 'radio' as const,
                    text: channelName || 'Connected',
                };
            case 'CONNECTING':
                return {
                    color: colors.accent.warning,
                    icon: 'sync' as const,
                    text: 'Connecting...',
                };
            case 'RECONNECTING':
                return {
                    color: colors.accent.warning,
                    icon: 'refresh' as const,
                    text: 'Reconnecting...',
                };
            case 'FAILED':
                return {
                    color: colors.accent.error,
                    icon: 'alert-circle' as const,
                    text: 'Connection Failed',
                };
            default:
                return {
                    color: colors.text.tertiary,
                    icon: 'radio-outline' as const,
                    text: 'Not Connected',
                };
        }
    };

    const config = getStatusConfig();

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
            disabled={!onPress}
        >
            <Animated.View style={[styles.statusDot, { backgroundColor: config.color }, pulseStyle]} />

            <View style={styles.info}>
                <View style={styles.row}>
                    <Ionicons name={config.icon} size={14} color={config.color} />
                    <Text style={[styles.status, { color: config.color }]}>
                        {config.text}
                    </Text>
                </View>

                {state === 'CONNECTED' && userCount > 0 && (
                    <Text style={styles.userCount}>
                        {userCount} {userCount === 1 ? 'user' : 'users'} online
                    </Text>
                )}

                {isMockMode && (
                    <Text style={styles.mockBadge}>DEMO MODE</Text>
                )}
            </View>

            {onPress && (
                <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
            )}
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.lg,
        gap: spacing.sm,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    info: {
        flex: 1,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    status: {
        fontSize: typography.size.sm,
        fontWeight: '600',
    },
    userCount: {
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    mockBadge: {
        fontSize: typography.size.xs,
        color: colors.accent.tertiary,
        fontWeight: '600',
        marginTop: 2,
    },
});

export default ConnectionStatus;
