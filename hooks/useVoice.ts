/**
 * useVoice Hook
 * 
 * Main hook for voice communication and PTT functionality
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { agoraService, pttService, type ConnectionState, type AgoraUser } from '@/services/voice';
import { useVoiceStore, useChannelStore } from '@/stores';
import * as Haptics from 'expo-haptics';

interface UseVoiceOptions {
    autoJoin?: boolean;
}

interface UseVoiceReturn {
    // State
    isConnected: boolean;
    isConnecting: boolean;
    isTalking: boolean;
    connectionState: ConnectionState;
    remoteUsers: AgoraUser[];
    audioLevel: number;
    elapsedTime: number;
    isMockMode: boolean;
    error: string | null;

    // Actions
    joinChannel: (channelId: string) => Promise<boolean>;
    leaveChannel: () => Promise<void>;
    startTalking: () => Promise<void>;
    stopTalking: () => Promise<void>;
    toggleMute: () => Promise<void>;
}

export function useVoice(options: UseVoiceOptions = {}): UseVoiceReturn {
    const { autoJoin = false } = options;

    // Zustand stores
    const voiceStore = useVoiceStore();
    const { activeChannel } = useChannelStore();

    // Local state
    const [isConnecting, setIsConnecting] = useState(false);
    const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
    const [remoteUsers, setRemoteUsers] = useState<AgoraUser[]>([]);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [error, setError] = useState<string | null>(null);

    // Refs for cleanup
    const isInitialized = useRef(false);
    const elapsedInterval = useRef<NodeJS.Timeout | null>(null);

    // Initialize Agora on mount
    useEffect(() => {
        const init = async () => {
            if (isInitialized.current) return;
            isInitialized.current = true;

            await agoraService.initialize();

            // Set up Agora callbacks
            agoraService.setCallbacks({
                onUserJoined: (uid) => {
                    setRemoteUsers(agoraService.getRemoteUsers());
                },
                onUserLeft: (uid) => {
                    setRemoteUsers(agoraService.getRemoteUsers());
                },
                onConnectionStateChanged: (state) => {
                    setConnectionState(state);
                    if (state === 'CONNECTED') {
                        setIsConnecting(false);
                    } else if (state === 'FAILED') {
                        setIsConnecting(false);
                        setError('Connection failed');
                    }
                },
                onError: (err) => {
                    setError(err.message);
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                },
            });

            // Set up PTT callbacks
            pttService.setCallbacks({
                onStart: () => {
                    voiceStore.startTalking();
                    // Start elapsed time tracking
                    elapsedInterval.current = setInterval(() => {
                        setElapsedTime(pttService.getElapsedTime());
                    }, 100);
                },
                onStop: (duration) => {
                    voiceStore.stopTalking();
                    // Stop elapsed time tracking
                    if (elapsedInterval.current) {
                        clearInterval(elapsedInterval.current);
                        elapsedInterval.current = null;
                    }
                    setElapsedTime(0);
                },
                onMaxDurationReached: () => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                },
            });
        };

        init();

        // Auto-join if enabled and channel is active
        if (autoJoin && activeChannel) {
            joinChannel(activeChannel.id);
        }

        // Cleanup
        return () => {
            pttService.cleanup();
            if (elapsedInterval.current) {
                clearInterval(elapsedInterval.current);
            }
        };
    }, [autoJoin, activeChannel?.id]);

    /**
     * Join a voice channel
     */
    const joinChannel = useCallback(async (channelId: string): Promise<boolean> => {
        setError(null);
        setIsConnecting(true);

        try {
            const success = await agoraService.joinChannel(channelId);
            if (success) {
                voiceStore.setCurrentChannel(channelId);
                voiceStore.setListening(true);
            } else {
                setError('Failed to join channel');
            }
            return success;
        } catch (err) {
            setError('Failed to join channel');
            setIsConnecting(false);
            return false;
        }
    }, [voiceStore]);

    /**
     * Leave the current channel
     */
    const leaveChannel = useCallback(async (): Promise<void> => {
        // Stop talking if active
        if (pttService.isActive()) {
            await pttService.stop();
        }

        await agoraService.leaveChannel();
        voiceStore.setCurrentChannel(null);
        voiceStore.setListening(false);
        voiceStore.reset();
        setRemoteUsers([]);
    }, [voiceStore]);

    /**
     * Start push-to-talk
     */
    const startTalking = useCallback(async (): Promise<void> => {
        if (!agoraService.getState().isConnected && !agoraService.isMock()) {
            console.warn('[useVoice] Not connected to channel');
            return;
        }
        await pttService.start();
    }, []);

    /**
     * Stop push-to-talk
     */
    const stopTalking = useCallback(async (): Promise<void> => {
        await pttService.stop();
    }, []);

    /**
     * Toggle mute state
     */
    const toggleMute = useCallback(async (): Promise<void> => {
        const currentState = voiceStore.isMuted;
        voiceStore.setMuted(!currentState);
        await agoraService.muteLocalAudio(!currentState);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, [voiceStore]);

    return {
        // State
        isConnected: connectionState === 'CONNECTED' || agoraService.isMock(),
        isConnecting,
        isTalking: voiceStore.isTalking,
        connectionState,
        remoteUsers,
        audioLevel: voiceStore.audioLevel,
        elapsedTime,
        isMockMode: agoraService.isMock(),
        error,

        // Actions
        joinChannel,
        leaveChannel,
        startTalking,
        stopTalking,
        toggleMute,
    };
}

export default useVoice;
