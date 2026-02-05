/**
 * Voice Waveform Component
 * 
 * Animated audio visualization bars
 */

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming,
    withDelay,
    cancelAnimation,
} from 'react-native-reanimated';

import { colors, spacing } from '@/lib/theme';

interface VoiceWaveformProps {
    isActive: boolean;
    barCount?: number;
    height?: number;
    color?: string;
    activeColor?: string;
}

const AnimatedBar = React.memo(function AnimatedBar({
    index,
    isActive,
    height,
    color,
    activeColor,
}: {
    index: number;
    isActive: boolean;
    height: number;
    color: string;
    activeColor: string;
}) {
    const barHeight = useSharedValue(8);
    const maxHeight = height;
    const minHeight = 4;

    useEffect(() => {
        if (isActive) {
            // Random animation for each bar
            const randomDuration = 100 + Math.random() * 150;
            const randomMax = minHeight + Math.random() * (maxHeight - minHeight);

            barHeight.value = withDelay(
                index * 30,
                withRepeat(
                    withSequence(
                        withTiming(randomMax, { duration: randomDuration }),
                        withTiming(minHeight + Math.random() * 10, { duration: randomDuration })
                    ),
                    -1,
                    true
                )
            );
        } else {
            cancelAnimation(barHeight);
            barHeight.value = withSpring(8, { damping: 15 });
        }
    }, [isActive, index, maxHeight, barHeight]);

    const animatedStyle = useAnimatedStyle(() => ({
        height: barHeight.value,
    }));

    return (
        <Animated.View
            style={[
                styles.bar,
                { backgroundColor: isActive ? activeColor : color },
                animatedStyle,
            ]}
        />
    );
});

export const VoiceWaveform = React.memo(function VoiceWaveform({
    isActive,
    barCount = 24,
    height = 40,
    color = colors.dial.track,
    activeColor = colors.voice.speaking,
}: VoiceWaveformProps) {
    return (
        <View style={[styles.container, { height }]}>
            {Array.from({ length: barCount }).map((_, index) => (
                <AnimatedBar
                    key={index}
                    index={index}
                    isActive={isActive}
                    height={height}
                    color={color}
                    activeColor={activeColor}
                />
            ))}
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
    },
    bar: {
        width: 4,
        borderRadius: 2,
        minHeight: 4,
    },
});

export default VoiceWaveform;
