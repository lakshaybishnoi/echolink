/**
 * Channel State Store
 * Manages frequencies/channels and their members
 */

import { create } from 'zustand';
import type { Channel, VoiceMessage, User } from '@/lib/types';

interface ChannelStore {
    // State
    channels: Channel[];
    activeChannel: Channel | null;
    channelMembers: Map<string, User[]>;
    recentMessages: VoiceMessage[];
    isLoading: boolean;
    error: string | null;

    // Actions
    setChannels: (channels: Channel[]) => void;
    addChannel: (channel: Channel) => void;
    removeChannel: (channelId: string) => void;
    setActiveChannel: (channel: Channel | null) => void;
    setChannelMembers: (channelId: string, members: User[]) => void;
    addMember: (channelId: string, member: User) => void;
    removeMember: (channelId: string, userId: string) => void;
    addMessage: (message: VoiceMessage) => void;
    clearMessages: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    channels: [] as Channel[],
    activeChannel: null as Channel | null,
    channelMembers: new Map<string, User[]>(),
    recentMessages: [] as VoiceMessage[],
    isLoading: false,
    error: null as string | null,
};

export const useChannelStore = create<ChannelStore>((set, get) => ({
    ...initialState,

    setChannels: (channels) => set({ channels }),

    addChannel: (channel) => set((state) => ({
        channels: [...state.channels, channel],
    })),

    removeChannel: (channelId) => set((state) => ({
        channels: state.channels.filter((c) => c.id !== channelId),
        activeChannel: state.activeChannel?.id === channelId ? null : state.activeChannel,
    })),

    setActiveChannel: (channel) => set({ activeChannel: channel }),

    setChannelMembers: (channelId, members) => {
        const newMap = new Map(get().channelMembers);
        newMap.set(channelId, members);
        set({ channelMembers: newMap });
    },

    addMember: (channelId, member) => {
        const members = get().channelMembers.get(channelId) || [];
        if (!members.find((m) => m.id === member.id)) {
            const newMap = new Map(get().channelMembers);
            newMap.set(channelId, [...members, member]);
            set({ channelMembers: newMap });
        }
    },

    removeMember: (channelId, userId) => {
        const members = get().channelMembers.get(channelId) || [];
        const newMap = new Map(get().channelMembers);
        newMap.set(channelId, members.filter((m) => m.id !== userId));
        set({ channelMembers: newMap });
    },

    addMessage: (message) => set((state) => ({
        recentMessages: [message, ...state.recentMessages].slice(0, 50), // Keep last 50
    })),

    clearMessages: () => set({ recentMessages: [] }),

    setLoading: (loading) => set({ isLoading: loading }),

    setError: (error) => set({ error }),

    reset: () => set(initialState),
}));
