/**
 * Agora Voice Service
 * 
 * Handles real-time voice communication using Agora SDK
 * Provides push-to-talk functionality and channel management
 */

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import { API, AUDIO } from '@/lib/constants';

// Types for Agora events
export interface AgoraUser {
    uid: number;
    isSpeaking: boolean;
    audioLevel: number;
}

export interface ChannelState {
    isConnected: boolean;
    channelId: string | null;
    localUid: number | null;
    remoteUsers: Map<number, AgoraUser>;
    isMuted: boolean;
}

export interface VoiceServiceCallbacks {
    onUserJoined?: (uid: number) => void;
    onUserLeft?: (uid: number) => void;
    onUserSpeaking?: (uid: number, speaking: boolean) => void;
    onAudioVolumeIndication?: (speakers: Array<{ uid: number; volume: number }>) => void;
    onConnectionStateChanged?: (state: ConnectionState) => void;
    onError?: (error: AgoraError) => void;
}

export type ConnectionState =
    | 'DISCONNECTED'
    | 'CONNECTING'
    | 'CONNECTED'
    | 'RECONNECTING'
    | 'FAILED';

export interface AgoraError {
    code: number;
    message: string;
}

// Check if Agora is available (requires native build)
const isAgoraAvailable = (): boolean => {
    try {
        return !!NativeModules.AgoraRtcNg;
    } catch {
        return false;
    }
};

class AgoraVoiceService {
    private engine: any = null;
    private state: ChannelState = {
        isConnected: false,
        channelId: null,
        localUid: null,
        remoteUsers: new Map(),
        isMuted: true, // Start muted (PTT mode)
    };
    private callbacks: VoiceServiceCallbacks = {};
    private isInitialized = false;
    private isMockMode = false;

    /**
     * Initialize the Agora engine
     */
    async initialize(): Promise<boolean> {
        if (this.isInitialized) {
            return true;
        }

        // Check if running in Expo Go (no native modules)
        if (!isAgoraAvailable()) {
            console.warn('[AgoraService] Running in mock mode (Expo Go detected)');
            this.isMockMode = true;
            this.isInitialized = true;
            return true;
        }

        try {
            const { createAgoraRtcEngine } = require('react-native-agora');

            this.engine = createAgoraRtcEngine();

            await this.engine.initialize({
                appId: API.AGORA_APP_ID,
                channelProfile: 1, // CHANNEL_PROFILE_LIVE_BROADCASTING
                audioScenario: 3, // AUDIO_SCENARIO_CHATROOM
            });

            // Configure for voice-only
            await this.engine.enableAudio();
            await this.engine.disableVideo();

            // Set audio profile for low latency
            await this.engine.setAudioProfile(
                3, // AUDIO_PROFILE_MUSIC_HIGH_QUALITY
                1  // AUDIO_SCENARIO_CHATROOM
            );

            // Enable volume indication for voice activity
            await this.engine.enableAudioVolumeIndication(200, 3, true);

            // Register event handlers
            this.registerEventHandlers();

            this.isInitialized = true;
            console.log('[AgoraService] Initialized successfully');
            return true;
        } catch (error) {
            console.error('[AgoraService] Initialization failed:', error);
            // Fall back to mock mode
            this.isMockMode = true;
            this.isInitialized = true;
            return true;
        }
    }

    /**
     * Register event handlers for Agora events
     */
    private registerEventHandlers(): void {
        if (!this.engine || this.isMockMode) return;

        this.engine.addListener('onUserJoined', (connection: any, uid: number) => {
            console.log('[AgoraService] User joined:', uid);
            this.state.remoteUsers.set(uid, {
                uid,
                isSpeaking: false,
                audioLevel: 0,
            });
            this.callbacks.onUserJoined?.(uid);
        });

        this.engine.addListener('onUserOffline', (connection: any, uid: number) => {
            console.log('[AgoraService] User left:', uid);
            this.state.remoteUsers.delete(uid);
            this.callbacks.onUserLeft?.(uid);
        });

        this.engine.addListener('onAudioVolumeIndication', (
            connection: any,
            speakers: Array<{ uid: number; volume: number }>,
            totalVolume: number
        ) => {
            // Update speaking states
            speakers.forEach((speaker) => {
                const isSpeaking = speaker.volume > 10;
                const user = this.state.remoteUsers.get(speaker.uid);
                if (user) {
                    const wasSpoken = user.isSpeaking;
                    user.isSpeaking = isSpeaking;
                    user.audioLevel = speaker.volume / 255;

                    if (wasSpoken !== isSpeaking) {
                        this.callbacks.onUserSpeaking?.(speaker.uid, isSpeaking);
                    }
                }
            });

            this.callbacks.onAudioVolumeIndication?.(speakers);
        });

        this.engine.addListener('onConnectionStateChanged', (
            connection: any,
            state: number,
            reason: number
        ) => {
            const stateMap: Record<number, ConnectionState> = {
                1: 'DISCONNECTED',
                2: 'CONNECTING',
                3: 'CONNECTED',
                4: 'RECONNECTING',
                5: 'FAILED',
            };

            const connectionState = stateMap[state] || 'DISCONNECTED';
            this.state.isConnected = connectionState === 'CONNECTED';
            this.callbacks.onConnectionStateChanged?.(connectionState);
        });

        this.engine.addListener('onError', (errorCode: number, msg: string) => {
            console.error('[AgoraService] Error:', errorCode, msg);
            this.callbacks.onError?.({ code: errorCode, message: msg });
        });
    }

    /**
     * Set event callbacks
     */
    setCallbacks(callbacks: VoiceServiceCallbacks): void {
        this.callbacks = callbacks;
    }

    /**
     * Join a voice channel
     */
    async joinChannel(channelId: string, token?: string): Promise<boolean> {
        if (!this.isInitialized) {
            await this.initialize();
        }

        if (this.isMockMode) {
            console.log('[AgoraService] Mock: Joining channel', channelId);
            this.state.channelId = channelId;
            this.state.isConnected = true;
            this.state.localUid = Math.floor(Math.random() * 100000);
            this.callbacks.onConnectionStateChanged?.('CONNECTED');
            return true;
        }

        try {
            // Generate a random UID for the local user
            const uid = Math.floor(Math.random() * 100000);

            await this.engine.joinChannel(
                token || '', // Token (empty for testing)
                channelId,
                uid,
                {
                    clientRoleType: 1, // BROADCASTER
                    publishMicrophoneTrack: true,
                    autoSubscribeAudio: true,
                }
            );

            this.state.channelId = channelId;
            this.state.localUid = uid;

            // Start muted (PTT mode)
            await this.muteLocalAudio(true);

            console.log('[AgoraService] Joined channel:', channelId);
            return true;
        } catch (error) {
            console.error('[AgoraService] Failed to join channel:', error);
            return false;
        }
    }

    /**
     * Leave the current channel
     */
    async leaveChannel(): Promise<void> {
        if (this.isMockMode) {
            this.state.channelId = null;
            this.state.isConnected = false;
            this.state.localUid = null;
            this.state.remoteUsers.clear();
            this.callbacks.onConnectionStateChanged?.('DISCONNECTED');
            return;
        }

        if (this.engine && this.state.channelId) {
            try {
                await this.engine.leaveChannel();
                this.state.channelId = null;
                this.state.isConnected = false;
                this.state.localUid = null;
                this.state.remoteUsers.clear();
                console.log('[AgoraService] Left channel');
            } catch (error) {
                console.error('[AgoraService] Error leaving channel:', error);
            }
        }
    }

    /**
     * Mute/unmute local audio (core PTT functionality)
     */
    async muteLocalAudio(mute: boolean): Promise<void> {
        this.state.isMuted = mute;

        if (this.isMockMode) {
            console.log('[AgoraService] Mock: Audio', mute ? 'muted' : 'unmuted');
            return;
        }

        if (this.engine) {
            try {
                await this.engine.muteLocalAudioStream(mute);
                console.log('[AgoraService] Audio', mute ? 'muted' : 'unmuted');
            } catch (error) {
                console.error('[AgoraService] Error toggling mute:', error);
            }
        }
    }

    /**
     * Start transmitting (PTT start)
     */
    async startTransmitting(): Promise<void> {
        await this.muteLocalAudio(false);
    }

    /**
     * Stop transmitting (PTT end)
     */
    async stopTransmitting(): Promise<void> {
        await this.muteLocalAudio(true);
    }

    /**
     * Check if currently transmitting
     */
    isTransmitting(): boolean {
        return !this.state.isMuted;
    }

    /**
     * Get current channel state
     */
    getState(): ChannelState {
        return { ...this.state };
    }

    /**
     * Get remote users in the channel
     */
    getRemoteUsers(): AgoraUser[] {
        return Array.from(this.state.remoteUsers.values());
    }

    /**
     * Check if running in mock mode
     */
    isMock(): boolean {
        return this.isMockMode;
    }

    /**
     * Cleanup and destroy the engine
     */
    async destroy(): Promise<void> {
        if (this.engine && !this.isMockMode) {
            await this.leaveChannel();
            this.engine.removeAllListeners();
            await this.engine.release();
            this.engine = null;
        }
        this.isInitialized = false;
    }
}

// Export singleton instance
export const agoraService = new AgoraVoiceService();
export default agoraService;
