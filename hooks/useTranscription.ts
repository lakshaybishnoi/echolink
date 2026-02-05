/**
 * useTranscription Hook
 * 
 * Hook for transcribing voice messages using Whisper
 */

import { useCallback, useState } from 'react';
import { openAIService, type TranscriptionResult } from '@/services/ai';
import { useMessageStore } from '@/stores';
import * as Haptics from 'expo-haptics';

interface UseTranscriptionReturn {
    // State
    isTranscribing: boolean;
    error: string | null;
    isMockMode: boolean;

    // Actions
    transcribeMessage: (messageId: string, audioUri: string) => Promise<TranscriptionResult | null>;
    transcribeAudio: (audioUri: string) => Promise<TranscriptionResult | null>;
}

export function useTranscription(): UseTranscriptionReturn {
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { updateMessage, setProcessing } = useMessageStore();

    /**
     * Transcribe a stored voice message
     */
    const transcribeMessage = useCallback(async (
        messageId: string,
        audioUri: string
    ): Promise<TranscriptionResult | null> => {
        setIsTranscribing(true);
        setError(null);
        setProcessing(messageId, true);

        try {
            const result = await openAIService.transcribeFromUri(audioUri);

            // Update the message with transcript
            updateMessage(messageId, {
                transcript: result.text,
                isProcessing: false,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Transcription failed';
            setError(errorMessage);

            updateMessage(messageId, {
                isProcessing: false,
                error: errorMessage,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

            return null;
        } finally {
            setIsTranscribing(false);
            setProcessing(messageId, false);
        }
    }, [updateMessage, setProcessing]);

    /**
     * Transcribe audio without storing (for live preview)
     */
    const transcribeAudio = useCallback(async (
        audioUri: string
    ): Promise<TranscriptionResult | null> => {
        setIsTranscribing(true);
        setError(null);

        try {
            const result = await openAIService.transcribeFromUri(audioUri);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Transcription failed';
            setError(errorMessage);
            return null;
        } finally {
            setIsTranscribing(false);
        }
    }, []);

    return {
        isTranscribing,
        error,
        isMockMode: openAIService.isMock(),
        transcribeMessage,
        transcribeAudio,
    };
}

export default useTranscription;
