/**
 * useChannel Hook
 * 
 * Hook for managing channel connections and state
 */

import { useCallback, useEffect } from 'react';
import { useChannelStore, useVoiceStore } from '@/stores';
import { agoraService } from '@/services/voice';
import type { Channel } from '@/lib/types';
import * as Haptics from 'expo-haptics';

interface UseChannelReturn {
    // State
    channels: Channel[];
    activeChannel: Channel | null;
    isLoading: boolean;
    error: string | null;

    // Actions
    selectChannel: (channel: Channel) => Promise<void>;
    leaveChannel: () => Promise<void>;
    refreshChannels: () => Promise<void>;
}

export function useChannel(): UseChannelReturn {
    const channelStore = useChannelStore();
    const voiceStore = useVoiceStore();

    /**
     * Select and join a channel
     */
    const selectChannel = useCallback(async (channel: Channel): Promise<void> => {
        channelStore.setLoading(true);
        channelStore.setError(null);

        try {
            // Leave current channel if any
            if (channelStore.activeChannel) {
                await agoraService.leaveChannel();
            }

            // Set as active
            channelStore.setActiveChannel(channel);
            voiceStore.setCurrentChannel(channel.id);

            // Join the voice channel
            const success = await agoraService.joinChannel(channel.id);

            if (success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                voiceStore.setListening(true);
            } else {
                channelStore.setError('Failed to connect to channel');
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
        } catch (error) {
            channelStore.setError('Failed to join channel');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            channelStore.setLoading(false);
        }
    }, [channelStore, voiceStore]);

    /**
     * Leave current channel
     */
    const leaveChannel = useCallback(async (): Promise<void> => {
        await agoraService.leaveChannel();
        channelStore.setActiveChannel(null);
        voiceStore.setCurrentChannel(null);
        voiceStore.setListening(false);
        voiceStore.reset();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [channelStore, voiceStore]);

    /**
     * Refresh channel list
     */
    const refreshChannels = useCallback(async (): Promise<void> => {
        channelStore.setLoading(true);

        try {
            // TODO: Fetch from Supabase
            // For now, channels are loaded from mock data
            await new Promise((resolve) => setTimeout(resolve, 500));
        } catch (error) {
            channelStore.setError('Failed to load channels');
        } finally {
            channelStore.setLoading(false);
        }
    }, [channelStore]);

    return {
        channels: channelStore.channels,
        activeChannel: channelStore.activeChannel,
        isLoading: channelStore.isLoading,
        error: channelStore.error,
        selectChannel,
        leaveChannel,
        refreshChannels,
    };
}

export default useChannel;
