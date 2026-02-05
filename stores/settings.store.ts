/**
 * Settings State Store
 * Manages user preferences and app configuration
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
    UserSettings,
    QuietZone,
    AudioFilter,
    HapticStyle,
    SpeakerMode,
    AppSkin
} from '@/lib/types';

interface SettingsStore extends UserSettings {
    // Computed states
    isInQuietZone: boolean;
    currentQuietZone: QuietZone | null;

    // Actions
    setAudioFilter: (filter: AudioFilter) => void;
    setHapticStyle: (style: HapticStyle) => void;
    setSpeakerMode: (mode: SpeakerMode) => void;
    setTheme: (theme: 'dark' | 'light' | 'system') => void;
    setSkin: (skin: AppSkin) => void;
    setEarSenseEnabled: (enabled: boolean) => void;

    // Quiet zones
    addQuietZone: (zone: QuietZone) => void;
    removeQuietZone: (zoneId: string) => void;
    updateQuietZone: (zoneId: string, updates: Partial<QuietZone>) => void;
    setInQuietZone: (inZone: boolean, zone?: QuietZone) => void;

    reset: () => void;
}

const initialSettings: UserSettings = {
    audioFilter: 'none',
    hapticStyle: 'default',
    speakerMode: 'auto',
    quietZones: [],
    earSenseEnabled: true,
    theme: 'dark',
    skin: 'default',
};

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set) => ({
            ...initialSettings,
            isInQuietZone: false,
            currentQuietZone: null,

            setAudioFilter: (filter) => set({ audioFilter: filter }),

            setHapticStyle: (style) => set({ hapticStyle: style }),

            setSpeakerMode: (mode) => set({ speakerMode: mode }),

            setTheme: (theme) => set({ theme }),

            setSkin: (skin) => set({ skin }),

            setEarSenseEnabled: (enabled) => set({ earSenseEnabled: enabled }),

            addQuietZone: (zone) => set((state) => ({
                quietZones: [...state.quietZones, zone],
            })),

            removeQuietZone: (zoneId) => set((state) => ({
                quietZones: state.quietZones.filter((z) => z.id !== zoneId),
            })),

            updateQuietZone: (zoneId, updates) => set((state) => ({
                quietZones: state.quietZones.map((z) =>
                    z.id === zoneId ? { ...z, ...updates } : z
                ),
            })),

            setInQuietZone: (inZone, zone) => set({
                isInQuietZone: inZone,
                currentQuietZone: zone || null,
            }),

            reset: () => set({
                ...initialSettings,
                isInQuietZone: false,
                currentQuietZone: null,
            }),
        }),
        {
            name: 'echolink-settings',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                audioFilter: state.audioFilter,
                hapticStyle: state.hapticStyle,
                speakerMode: state.speakerMode,
                quietZones: state.quietZones,
                earSenseEnabled: state.earSenseEnabled,
                theme: state.theme,
                skin: state.skin,
            }),
        }
    )
);
