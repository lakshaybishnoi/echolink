/**
 * Voice State Store
 * Manages real-time voice communication state
 */

import { create } from 'zustand';
import type { VoiceState, SpatialPosition } from '@/lib/types';

interface VoiceStore extends VoiceState {
    // Actions
    startTalking: () => void;
    stopTalking: () => void;
    setListening: (listening: boolean) => void;
    setMuted: (muted: boolean) => void;
    setCurrentChannel: (channelId: string | null) => void;
    setAudioLevel: (level: number) => void;
    setSpatialPosition: (position: SpatialPosition | undefined) => void;
    reset: () => void;
}

const initialState: VoiceState = {
    isTalking: false,
    isListening: false,
    isMuted: false,
    currentChannelId: null,
    audioLevel: 0,
    spatialPosition: undefined,
};

export const useVoiceStore = create<VoiceStore>((set) => ({
    ...initialState,

    startTalking: () => set({ isTalking: true }),

    stopTalking: () => set({ isTalking: false, audioLevel: 0 }),

    setListening: (listening) => set({ isListening: listening }),

    setMuted: (muted) => set({ isMuted: muted }),

    setCurrentChannel: (channelId) => set({ currentChannelId: channelId }),

    setAudioLevel: (level) => set({ audioLevel: Math.min(1, Math.max(0, level)) }),

    setSpatialPosition: (position) => set({ spatialPosition: position }),

    reset: () => set(initialState),
}));
