/**
 * useHaptics Hook
 * 
 * Hook for haptic feedback patterns
 */

import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '@/stores';

interface UseHapticsReturn {
    // Basic haptics
    light: () => Promise<void>;
    medium: () => Promise<void>;
    heavy: () => Promise<void>;

    // Notification haptics
    success: () => Promise<void>;
    warning: () => Promise<void>;
    error: () => Promise<void>;

    // Custom patterns
    dialTick: () => Promise<void>;
    dialSelect: () => Promise<void>;
    pttStart: () => Promise<void>;
    pttEnd: () => Promise<void>;
    pttPulse: () => Promise<void>;

    // Selection feedback
    selection: () => Promise<void>;
}

export function useHaptics(): UseHapticsReturn {
    const { hapticStyle } = useSettingsStore();

    // Helper to check if haptics are enabled
    const shouldVibrate = useCallback(() => {
        return hapticStyle !== 'subtle'; // 'subtle' means minimal haptics
    }, [hapticStyle]);

    // Helper to get intensity multiplier
    const getIntensity = useCallback(() => {
        switch (hapticStyle) {
            case 'intense':
                return 'heavy';
            case 'tactical':
                return 'medium';
            case 'subtle':
                return 'light';
            default:
                return 'medium';
        }
    }, [hapticStyle]);

    // Basic haptics
    const light = useCallback(async () => {
        if (!shouldVibrate()) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [shouldVibrate]);

    const medium = useCallback(async () => {
        if (!shouldVibrate()) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, [shouldVibrate]);

    const heavy = useCallback(async () => {
        if (!shouldVibrate()) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, [shouldVibrate]);

    // Notification haptics
    const success = useCallback(async () => {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, []);

    const warning = useCallback(async () => {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }, []);

    const error = useCallback(async () => {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }, []);

    // Custom patterns for the dial
    const dialTick = useCallback(async () => {
        if (!shouldVibrate()) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [shouldVibrate]);

    const dialSelect = useCallback(async () => {
        if (!shouldVibrate()) return;
        // Double haptic for selection
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await new Promise((r) => setTimeout(r, 50));
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [shouldVibrate]);

    // PTT patterns
    const pttStart = useCallback(async () => {
        const style = hapticStyle === 'intense'
            ? Haptics.ImpactFeedbackStyle.Heavy
            : Haptics.ImpactFeedbackStyle.Medium;
        await Haptics.impactAsync(style);
    }, [hapticStyle]);

    const pttEnd = useCallback(async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, []);

    const pttPulse = useCallback(async () => {
        if (!shouldVibrate()) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [shouldVibrate]);

    // Selection feedback
    const selection = useCallback(async () => {
        await Haptics.selectionAsync();
    }, []);

    return {
        light,
        medium,
        heavy,
        success,
        warning,
        error,
        dialTick,
        dialSelect,
        pttStart,
        pttEnd,
        pttPulse,
        selection,
    };
}

export default useHaptics;
