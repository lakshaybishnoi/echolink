/**
 * Push-to-Talk Service
 * 
 * High-level PTT logic with haptic feedback and timing controls
 */

import * as Haptics from 'expo-haptics';
import { agoraService } from './agora.service';
import { PTT } from '@/lib/constants';

export interface PTTState {
    isActive: boolean;
    duration: number;
    startTime: number | null;
}

export interface PTTCallbacks {
    onStart?: () => void;
    onStop?: (duration: number) => void;
    onPulse?: (elapsed: number) => void;
    onMaxDurationReached?: () => void;
}

class PTTService {
    private state: PTTState = {
        isActive: false,
        duration: 0,
        startTime: null,
    };

    private callbacks: PTTCallbacks = {};
    private pulseInterval: NodeJS.Timeout | null = null;
    private maxDurationTimeout: NodeJS.Timeout | null = null;

    /**
     * Set event callbacks
     */
    setCallbacks(callbacks: PTTCallbacks): void {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    /**
     * Start push-to-talk transmission
     */
    async start(): Promise<boolean> {
        if (this.state.isActive) {
            return false; // Already active
        }

        // Haptic feedback on start
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        // Update state
        this.state.isActive = true;
        this.state.startTime = Date.now();
        this.state.duration = 0;

        // Start transmission
        await agoraService.startTransmitting();

        // Start pulse interval for haptic feedback
        this.pulseInterval = setInterval(async () => {
            if (this.state.startTime) {
                const elapsed = Date.now() - this.state.startTime;
                this.state.duration = elapsed;

                // Light haptic pulse every interval
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                this.callbacks.onPulse?.(elapsed);
            }
        }, PTT.HAPTIC_INTERVAL * 10); // Every 500ms

        // Set max duration timeout
        this.maxDurationTimeout = setTimeout(async () => {
            if (this.state.isActive) {
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                this.callbacks.onMaxDurationReached?.();
                await this.stop();
            }
        }, PTT.MAX_DURATION);

        this.callbacks.onStart?.();
        console.log('[PTTService] Started transmission');

        return true;
    }

    /**
     * Stop push-to-talk transmission
     */
    async stop(): Promise<number> {
        if (!this.state.isActive) {
            return 0;
        }

        // Calculate duration
        const duration = this.state.startTime
            ? Date.now() - this.state.startTime
            : 0;

        // Clear intervals and timeouts
        if (this.pulseInterval) {
            clearInterval(this.pulseInterval);
            this.pulseInterval = null;
        }
        if (this.maxDurationTimeout) {
            clearTimeout(this.maxDurationTimeout);
            this.maxDurationTimeout = null;
        }

        // Stop transmission
        await agoraService.stopTransmitting();

        // Update state
        this.state.isActive = false;
        this.state.duration = duration;
        this.state.startTime = null;

        // Haptic feedback on stop
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        // Check if it was too short (accidental tap)
        if (duration < PTT.MIN_HOLD_DURATION) {
            console.log('[PTTService] Too short, ignored');
            return 0;
        }

        this.callbacks.onStop?.(duration);
        console.log('[PTTService] Stopped transmission, duration:', duration, 'ms');

        return duration;
    }

    /**
     * Check if PTT is currently active
     */
    isActive(): boolean {
        return this.state.isActive;
    }

    /**
     * Get current state
     */
    getState(): PTTState {
        return { ...this.state };
    }

    /**
     * Get elapsed time since transmission started
     */
    getElapsedTime(): number {
        if (!this.state.isActive || !this.state.startTime) {
            return 0;
        }
        return Date.now() - this.state.startTime;
    }

    /**
     * Cleanup
     */
    cleanup(): void {
        if (this.pulseInterval) {
            clearInterval(this.pulseInterval);
            this.pulseInterval = null;
        }
        if (this.maxDurationTimeout) {
            clearTimeout(this.maxDurationTimeout);
            this.maxDurationTimeout = null;
        }
        this.state = {
            isActive: false,
            duration: 0,
            startTime: null,
        };
    }
}

// Export singleton
export const pttService = new PTTService();
export default pttService;
