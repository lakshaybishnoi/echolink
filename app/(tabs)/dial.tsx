/**
 * Dial Screen - Main PTT Interface
 * 
 * The core walkie-talkie experience with haptic analog dial
 * and push-to-talk button
 */

import { useCallback, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useVoice, useChannel, useHaptics } from '@/hooks';
import { PTTButton, AnalogDial, VoiceWaveform, ConnectionStatus } from '@/components';
import { colors, typography, spacing } from '@/lib/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DIAL_SIZE = Math.min(SCREEN_WIDTH * 0.7, 280);

// Frequency mapping (dial value 0-100 to FM frequency)
const valueToFrequency = (value: number): string => {
    const minFreq = 88.0;
    const maxFreq = 108.0;
    const freq = minFreq + (value / 100) * (maxFreq - minFreq);
    return freq.toFixed(1);
};

export default function DialScreen() {
    // Voice hook for PTT and channel management
    const {
        isConnected,
        isConnecting,
        isTalking,
        connectionState,
        remoteUsers,
        elapsedTime,
        isMockMode,
        error,
        joinChannel,
        startTalking,
        stopTalking,
    } = useVoice();

    const { activeChannel } = useChannel();
    const haptics = useHaptics();

    // Local state for dial
    const [dialValue, setDialValue] = useState(50);
    const currentFrequency = valueToFrequency(dialValue);

    // Auto-join a demo channel on mount (for testing)
    useEffect(() => {
        const autoConnect = async () => {
            if (!isConnected && !isConnecting) {
                await joinChannel('demo-channel');
            }
        };
        autoConnect();
    }, []);

    // Handle dial value change
    const handleDialChange = useCallback((value: number) => {
        setDialValue(value);
    }, []);

    // Handle dial tick pass
    const handleTickPass = useCallback(() => {
        // Haptic is handled in AnalogDial, but we can do additional logic here
    }, []);

    // PTT handlers
    const handlePTTStart = useCallback(async () => {
        await startTalking();
    }, [startTalking]);

    const handlePTTEnd = useCallback(async () => {
        await stopTalking();
    }, [stopTalking]);

    // Format elapsed time
    const formatElapsedTime = (ms: number): string => {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header - Connection Status */}
            <Animated.View
                entering={FadeIn.delay(100)}
                style={styles.header}
            >
                <ConnectionStatus
                    state={connectionState}
                    channelName={activeChannel?.name || 'Demo Channel'}
                    userCount={remoteUsers.length}
                    isMockMode={isMockMode}
                />
            </Animated.View>

            {/* Frequency Display */}
            <Animated.View
                entering={FadeIn.delay(200)}
                style={styles.frequencyContainer}
            >
                <Text style={styles.frequencyLabel}>FREQUENCY</Text>
                <View style={styles.frequencyDisplay}>
                    <Text style={styles.frequencyText}>{currentFrequency}</Text>
                    <Text style={styles.frequencyUnit}>FM</Text>
                </View>
                {isTalking && (
                    <Text style={styles.elapsedTime}>
                        {formatElapsedTime(elapsedTime)}
                    </Text>
                )}
            </Animated.View>

            {/* Analog Dial */}
            <Animated.View
                entering={FadeIn.delay(300)}
                style={styles.dialContainer}
            >
                <AnalogDial
                    size={DIAL_SIZE}
                    value={dialValue}
                    onChange={handleDialChange}
                    onTickPass={handleTickPass}
                    disabled={isTalking}
                />
            </Animated.View>

            {/* Waveform Visualization */}
            <Animated.View
                entering={FadeIn.delay(400)}
                style={styles.waveformContainer}
            >
                <VoiceWaveform
                    isActive={isTalking}
                    barCount={28}
                    height={50}
                />
            </Animated.View>

            {/* PTT Button */}
            <Animated.View
                entering={FadeIn.delay(500)}
                style={styles.pttContainer}
            >
                <PTTButton
                    isActive={isTalking}
                    isConnected={isConnected || isMockMode}
                    onPressIn={handlePTTStart}
                    onPressOut={handlePTTEnd}
                    size={88}
                />
            </Animated.View>

            {/* Error display */}
            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.sm,
    },
    frequencyContainer: {
        alignItems: 'center',
        paddingVertical: spacing.lg,
    },
    frequencyLabel: {
        fontSize: typography.size.xs,
        fontWeight: '600',
        color: colors.text.tertiary,
        letterSpacing: 2,
        marginBottom: spacing.xs,
    },
    frequencyDisplay: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    frequencyText: {
        fontSize: typography.size.hero,
        fontWeight: '200',
        color: colors.accent.primary,
        letterSpacing: 2,
        fontVariant: ['tabular-nums'],
    },
    frequencyUnit: {
        fontSize: typography.size.xl,
        color: colors.text.tertiary,
        marginLeft: spacing.sm,
        fontWeight: '300',
    },
    elapsedTime: {
        fontSize: typography.size.lg,
        color: colors.voice.speaking,
        marginTop: spacing.sm,
        fontWeight: '500',
        fontVariant: ['tabular-nums'],
    },
    dialContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    waveformContainer: {
        paddingHorizontal: spacing.xl,
        marginBottom: spacing.lg,
    },
    pttContainer: {
        alignItems: 'center',
        paddingBottom: spacing.xxl,
    },
    errorContainer: {
        position: 'absolute',
        bottom: 120,
        left: spacing.lg,
        right: spacing.lg,
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
        padding: spacing.md,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.accent.error,
    },
    errorText: {
        color: colors.accent.error,
        fontSize: typography.size.sm,
        textAlign: 'center',
    },
});
