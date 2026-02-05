/**
 * PTT Button Component
 * 
 * Push-to-talk button with animated glow and haptic feedback
 */

import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming,
    interpolateColor,
    cancelAnimation,
} from 'react-native-reanimated';

import { colors, typography, spacing, radius } from '@/lib/theme';

interface PTTButtonProps {
    isActive: boolean;
    isConnected: boolean;
    onPressIn: () => void;
    onPressOut: () => void;
    size?: number;
}

const PTT_BUTTON_SIZE = 88;

export const PTTButton = React.memo(function PTTButton({
    isActive,
    isConnected,
    onPressIn,
    onPressOut,
    size = PTT_BUTTON_SIZE,
}: PTTButtonProps) {
    // Animation values
    const scale = useSharedValue(1);
    const glowIntensity = useSharedValue(0);
    const pulseScale = useSharedValue(1);

    const handlePressIn = useCallback(() => {
        if (!isConnected) return;

        // Scale down slightly
        scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });

        // Start glow animation
        glowIntensity.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 400 }),
                withTiming(0.6, { duration: 400 })
            ),
            -1,
            true
        );

        // Start pulse animation
        pulseScale.value = withRepeat(
            withSequence(
                withTiming(1.2, { duration: 600 }),
                withTiming(1, { duration: 600 })
            ),
            -1,
            true
        );

        onPressIn();
    }, [isConnected, onPressIn, scale, glowIntensity, pulseScale]);

    const handlePressOut = useCallback(() => {
        // Reset animations
        scale.value = withSpring(1, { damping: 15, stiffness: 200 });
        cancelAnimation(glowIntensity);
        cancelAnimation(pulseScale);
        glowIntensity.value = withTiming(0, { duration: 200 });
        pulseScale.value = withTiming(1, { duration: 200 });

        onPressOut();
    }, [onPressOut, scale, glowIntensity, pulseScale]);

    // Animated styles
    const buttonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const innerStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(
            glowIntensity.value,
            [0, 1],
            [colors.accent.primary, colors.voice.speaking]
        ),
    }));

    const glowStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
        opacity: glowIntensity.value * 0.5,
    }));

    const shadowStyle = useAnimatedStyle(() => ({
        shadowOpacity: 0.3 + glowIntensity.value * 0.4,
        shadowRadius: 10 + glowIntensity.value * 15,
    }));

    return (
        <View style={styles.container}>
            {/* Pulse ring */}
            <Animated.View
                style={[
                    styles.pulseRing,
                    { width: size + 40, height: size + 40, borderRadius: (size + 40) / 2 },
                    glowStyle,
                ]}
            />

            {/* Main button */}
            <Pressable
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={!isConnected}
            >
                <Animated.View
                    style={[
                        styles.button,
                        { width: size, height: size, borderRadius: size / 2 },
                        buttonStyle,
                        shadowStyle,
                    ]}
                >
                    <Animated.View
                        style={[
                            styles.inner,
                            { borderRadius: (size - 8) / 2 },
                            innerStyle,
                            !isConnected && styles.disabled,
                        ]}
                    >
                        <Text style={styles.icon}>
                            {isActive ? '🎙️' : isConnected ? '🔊' : '📴'}
                        </Text>
                    </Animated.View>
                </Animated.View>
            </Pressable>

            {/* Label */}
            <Text style={[styles.label, isActive && styles.labelActive]}>
                {isActive
                    ? 'TRANSMITTING...'
                    : isConnected
                        ? 'HOLD TO TALK'
                        : 'NOT CONNECTED'}
            </Text>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    pulseRing: {
        position: 'absolute',
        backgroundColor: colors.voice.speaking,
        opacity: 0,
    },
    button: {
        padding: 4,
        backgroundColor: colors.background.tertiary,
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        elevation: 8,
    },
    inner: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabled: {
        backgroundColor: colors.dial.inactive,
        opacity: 0.5,
    },
    icon: {
        fontSize: 32,
    },
    label: {
        marginTop: spacing.md,
        fontSize: typography.size.sm,
        fontWeight: '600',
        color: colors.text.secondary,
        letterSpacing: 2,
    },
    labelActive: {
        color: colors.voice.speaking,
    },
});

export default PTTButton;
