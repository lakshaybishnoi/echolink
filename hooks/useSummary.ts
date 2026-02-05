/**
 * useSummary Hook
 * 
 * Hook for AI-powered message summarization
 */

import { useCallback, useState } from 'react';
import { openAIService, type SummaryResult } from '@/services/ai';
import { useMessageStore } from '@/stores';
import * as Haptics from 'expo-haptics';

interface UseSummaryReturn {
    // State
    isSummarizing: boolean;
    error: string | null;
    isMockMode: boolean;

    // Actions
    summarizeMessage: (messageId: string, transcript: string) => Promise<SummaryResult | null>;
    summarizeText: (text: string) => Promise<SummaryResult | null>;
    generateRecap: (channelId: string) => Promise<string | null>;
}

export function useSummary(): UseSummaryReturn {
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { updateMessage, getChannelMessages, setProcessing } = useMessageStore();

    /**
     * Summarize a voice message
     */
    const summarizeMessage = useCallback(async (
        messageId: string,
        transcript: string
    ): Promise<SummaryResult | null> => {
        setIsSummarizing(true);
        setError(null);
        setProcessing(messageId, true);

        try {
            const result = await openAIService.summarize(transcript);

            // Update the message with summary
            updateMessage(messageId, {
                summary: result.summary,
                isProcessing: false,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Summarization failed';
            setError(errorMessage);

            updateMessage(messageId, {
                isProcessing: false,
                error: errorMessage,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

            return null;
        } finally {
            setIsSummarizing(false);
            setProcessing(messageId, false);
        }
    }, [updateMessage, setProcessing]);

    /**
     * Summarize arbitrary text
     */
    const summarizeText = useCallback(async (
        text: string
    ): Promise<SummaryResult | null> => {
        setIsSummarizing(true);
        setError(null);

        try {
            const result = await openAIService.summarize(text);
            return result;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Summarization failed';
            setError(errorMessage);
            return null;
        } finally {
            setIsSummarizing(false);
        }
    }, []);

    /**
     * Generate a recap of recent channel messages
     */
    const generateRecap = useCallback(async (
        channelId: string
    ): Promise<string | null> => {
        setIsSummarizing(true);
        setError(null);

        try {
            const messages = getChannelMessages(channelId);

            if (messages.length === 0) {
                setError('No messages to summarize');
                return null;
            }

            // Prepare messages for recap
            const formattedMessages = messages
                .filter((m) => m.transcript)
                .slice(0, 20) // Limit to recent 20
                .map((m) => ({
                    sender: m.sender?.displayName || 'Unknown',
                    text: m.transcript || '',
                    timestamp: m.createdAt,
                }));

            if (formattedMessages.length === 0) {
                setError('No transcribed messages available');
                return null;
            }

            const recap = await openAIService.generateRecap(formattedMessages);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            return recap;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Recap generation failed';
            setError(errorMessage);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return null;
        } finally {
            setIsSummarizing(false);
        }
    }, [getChannelMessages]);

    return {
        isSummarizing,
        error,
        isMockMode: openAIService.isMock(),
        summarizeMessage,
        summarizeText,
        generateRecap,
    };
}

export default useSummary;
