/**
 * Analog Dial Component
 * 
 * Rotatable frequency dial with haptic feedback
 */

import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

import { colors, typography, spacing } from '@/lib/theme';

interface AnalogDialProps {
    size?: number;
    tickCount?: number;
    value: number; // 0-100
    onChange?: (value: number) => void;
    onTickPass?: () => void;
    disabled?: boolean;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DEFAULT_SIZE = Math.min(SCREEN_WIDTH * 0.75, 300);

export const AnalogDial = React.memo(function AnalogDial({
    size = DEFAULT_SIZE,
    tickCount = 12,
    value = 50,
    onChange,
    onTickPass,
    disabled = false,
}: AnalogDialProps) {
    const rotation = useSharedValue((value / 100) * 270 - 135);
    const lastTickValue = useSharedValue(Math.floor(value / (100 / tickCount)));

    // Generate tick positions
    const ticks = useMemo(() => {
        return Array.from({ length: tickCount }).map((_, i) => {
            const angle = (i / tickCount) * 270 - 135;
            return { angle, index: i };
        });
    }, [tickCount]);

    // Haptic feedback on tick pass
    const triggerTickHaptic = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onTickPass?.();
    }, [onTickPass]);

    // Update value callback
    const updateValue = useCallback((newValue: number) => {
        onChange?.(newValue);
    }, [onChange]);

    // Pan gesture for dial rotation
    const panGesture = Gesture.Pan()
        .enabled(!disabled)
        .onUpdate((event) => {
            // Calculate rotation based on horizontal movement
            const delta = event.translationX * 0.5;
            const newRotation = Math.max(-135, Math.min(135, rotation.value + delta));

            // Calculate value (0-100)
            const newValue = Math.round(((newRotation + 135) / 270) * 100);

            // Check if we passed a tick
            const currentTick = Math.floor(newValue / (100 / tickCount));
            if (currentTick !== lastTickValue.value) {
                lastTickValue.value = currentTick;
                runOnJS(triggerTickHaptic)();
            }

            rotation.value = newRotation;
            runOnJS(updateValue)(newValue);
        })
        .onEnd(() => {
            // Optional: snap to nearest tick
            const tickSize = 270 / tickCount;
            const nearestTick = Math.round((rotation.value + 135) / tickSize) * tickSize - 135;
            rotation.value = withSpring(nearestTick, { damping: 15, stiffness: 150 });
        });

    // Animated dial style
    const dialStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }],
    }));

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            {/* Outer glow ring */}
            <View style={[styles.glowRing, { width: size + 30, height: size + 30 }]} />

            {/* Main dial */}
            <GestureDetector gesture={panGesture}>
                <Animated.View
                    style={[
                        styles.dial,
                        { width: size, height: size, borderRadius: size / 2 },
                        dialStyle,
                        disabled && styles.dialDisabled,
                    ]}
                >
                    {/* Tick marks */}
                    {ticks.map((tick) => (
                        <View
                            key={tick.index}
                            style={[
                                styles.tick,
                                {
                                    transform: [
                                        { rotate: `${tick.angle}deg` },
                                        { translateY: -size / 2 + 16 },
                                    ],
                                },
                                tick.index % 3 === 0 && styles.majorTick,
                            ]}
                        />
                    ))}

                    {/* Center hub */}
                    <View style={styles.centerHub}>
                        {/* Pointer indicator */}
                        <View style={styles.pointer} />
                    </View>
                </Animated.View>
            </GestureDetector>

            {/* Frequency markers around the dial */}
            <View style={[styles.markerContainer, { width: size + 60, height: size + 60 }]}>
                {[88, 95, 104, 108].map((freq, i) => {
                    const angle = (i / 3) * 180 - 90;
                    const radians = (angle * Math.PI) / 180;
                    const markerRadius = size / 2 + 30;
                    return (
                        <Text
                            key={freq}
                            style={[
                                styles.marker,
                                {
                                    left: markerRadius + Math.cos(radians) * markerRadius - 15,
                                    top: markerRadius + Math.sin(radians) * markerRadius - 8,
                                },
                            ]}
                        >
                            {freq}
                        </Text>
                    );
                })}
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    glowRing: {
        position: 'absolute',
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: colors.accent.primary,
        opacity: 0.2,
    },
    dial: {
        backgroundColor: colors.background.tertiary,
        borderWidth: 3,
        borderColor: colors.dial.track,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dialDisabled: {
        opacity: 0.5,
    },
    tick: {
        position: 'absolute',
        width: 2,
        height: 10,
        backgroundColor: colors.dial.inactive,
        borderRadius: 1,
    },
    majorTick: {
        width: 3,
        height: 14,
        backgroundColor: colors.dial.marker,
    },
    centerHub: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: colors.background.secondary,
        borderWidth: 2,
        borderColor: colors.accent.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pointer: {
        position: 'absolute',
        top: -8,
        width: 4,
        height: 25,
        backgroundColor: colors.accent.primary,
        borderRadius: 2,
    },
    markerContainer: {
        position: 'absolute',
    },
    marker: {
        position: 'absolute',
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        fontWeight: '500',
    },
});

export default AnalogDial;
