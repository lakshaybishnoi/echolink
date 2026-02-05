/**
 * Audio Recording Service
 * 
 * Handles audio recording for voice messages
 */

import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

export interface RecordingResult {
    uri: string;
    duration: number;
    fileSize?: number;
}

export interface RecordingState {
    isRecording: boolean;
    duration: number;
    metering: number;
}

class AudioRecordingService {
    private recording: Audio.Recording | null = null;
    private recordingUri: string | null = null;
    private startTime: number = 0;

    /**
     * Initialize audio permissions
     */
    async initialize(): Promise<boolean> {
        try {
            const { status } = await Audio.requestPermissionsAsync();
            if (status !== 'granted') {
                console.error('[AudioRecording] Permission denied');
                return false;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
                staysActiveInBackground: true,
                shouldDuckAndroid: true,
            });

            return true;
        } catch (error) {
            console.error('[AudioRecording] Init error:', error);
            return false;
        }
    }

    /**
     * Start recording audio
     */
    async startRecording(): Promise<boolean> {
        if (this.recording) {
            console.warn('[AudioRecording] Already recording');
            return false;
        }

        try {
            const hasPermission = await this.initialize();
            if (!hasPermission) {
                return false;
            }

            const recording = new Audio.Recording();

            await recording.prepareToRecordAsync({
                android: {
                    extension: '.m4a',
                    outputFormat: Audio.AndroidOutputFormat.MPEG_4,
                    audioEncoder: Audio.AndroidAudioEncoder.AAC,
                    sampleRate: 44100,
                    numberOfChannels: 1,
                    bitRate: 128000,
                },
                ios: {
                    extension: '.m4a',
                    audioQuality: Audio.IOSAudioQuality.HIGH,
                    sampleRate: 44100,
                    numberOfChannels: 1,
                    bitRate: 128000,
                    linearPCMBitDepth: 16,
                    linearPCMIsBigEndian: false,
                    linearPCMIsFloat: false,
                },
                web: {
                    mimeType: 'audio/webm',
                    bitsPerSecond: 128000,
                },
            });

            await recording.startAsync();

            this.recording = recording;
            this.startTime = Date.now();

            console.log('[AudioRecording] Started');
            return true;
        } catch (error) {
            console.error('[AudioRecording] Start error:', error);
            return false;
        }
    }

    /**
     * Stop recording and get the result
     */
    async stopRecording(): Promise<RecordingResult | null> {
        if (!this.recording) {
            console.warn('[AudioRecording] Not recording');
            return null;
        }

        try {
            await this.recording.stopAndUnloadAsync();

            const uri = this.recording.getURI();
            const duration = Date.now() - this.startTime;

            this.recording = null;
            this.recordingUri = uri;

            if (!uri) {
                console.error('[AudioRecording] No URI returned');
                return null;
            }

            // Get file info
            let fileSize: number | undefined;
            try {
                const fileInfo = await FileSystem.getInfoAsync(uri);
                if (fileInfo.exists && 'size' in fileInfo) {
                    fileSize = fileInfo.size;
                }
            } catch {
                // Ignore file info errors
            }

            console.log('[AudioRecording] Stopped, duration:', duration, 'ms');

            return {
                uri,
                duration,
                fileSize,
            };
        } catch (error) {
            console.error('[AudioRecording] Stop error:', error);
            this.recording = null;
            return null;
        }
    }

    /**
     * Cancel recording without saving
     */
    async cancelRecording(): Promise<void> {
        if (!this.recording) {
            return;
        }

        try {
            await this.recording.stopAndUnloadAsync();

            // Delete the file
            const uri = this.recording.getURI();
            if (uri) {
                await FileSystem.deleteAsync(uri, { idempotent: true });
            }

            this.recording = null;
            console.log('[AudioRecording] Cancelled');
        } catch (error) {
            console.error('[AudioRecording] Cancel error:', error);
            this.recording = null;
        }
    }

    /**
     * Get current recording duration
     */
    getDuration(): number {
        if (!this.recording || !this.startTime) {
            return 0;
        }
        return Date.now() - this.startTime;
    }

    /**
     * Check if currently recording
     */
    isRecording(): boolean {
        return this.recording !== null;
    }

    /**
     * Get the last recording URI
     */
    getLastRecordingUri(): string | null {
        return this.recordingUri;
    }

    /**
     * Delete a recording file
     */
    async deleteRecording(uri: string): Promise<void> {
        try {
            await FileSystem.deleteAsync(uri, { idempotent: true });
        } catch (error) {
            console.error('[AudioRecording] Delete error:', error);
        }
    }
}

// Export singleton
export const audioRecordingService = new AudioRecordingService();
export default audioRecordingService;
