/**
 * Message Store
 * 
 * Manages voice messages, transcripts, and AI summaries
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { VoiceMessage, User } from '@/lib/types';

// Extended message type with AI features
export interface EnhancedVoiceMessage extends VoiceMessage {
    sender?: User;
    audioUri?: string;
    isProcessing?: boolean;
    error?: string;
}

interface MessageState {
    // Messages by channel
    messagesByChannel: Record<string, EnhancedVoiceMessage[]>;

    // Currently playing message
    playingMessageId: string | null;

    // Processing state
    processingMessageIds: Set<string>;

    // Search
    searchQuery: string;
    searchResults: string[];

    // Loading states
    isLoading: boolean;
    error: string | null;
}

interface MessageActions {
    // Message management
    addMessage: (channelId: string, message: EnhancedVoiceMessage) => void;
    updateMessage: (messageId: string, updates: Partial<EnhancedVoiceMessage>) => void;
    deleteMessage: (channelId: string, messageId: string) => void;

    // Get messages
    getChannelMessages: (channelId: string) => EnhancedVoiceMessage[];
    getMessage: (messageId: string) => EnhancedVoiceMessage | undefined;

    // Playback
    setPlayingMessage: (messageId: string | null) => void;

    // Processing
    setProcessing: (messageId: string, isProcessing: boolean) => void;

    // Search
    setSearchQuery: (query: string) => void;
    setSearchResults: (results: string[]) => void;

    // State
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;

    // Clear
    clearChannelMessages: (channelId: string) => void;
    clearAllMessages: () => void;
}

const initialState: MessageState = {
    messagesByChannel: {},
    playingMessageId: null,
    processingMessageIds: new Set(),
    searchQuery: '',
    searchResults: [],
    isLoading: false,
    error: null,
};

export const useMessageStore = create<MessageState & MessageActions>()(
    persist(
        (set, get) => ({
            ...initialState,

            addMessage: (channelId, message) => {
                set((state) => {
                    const channelMessages = state.messagesByChannel[channelId] || [];
                    return {
                        messagesByChannel: {
                            ...state.messagesByChannel,
                            [channelId]: [message, ...channelMessages],
                        },
                    };
                });
            },

            updateMessage: (messageId, updates) => {
                set((state) => {
                    const newMessagesByChannel = { ...state.messagesByChannel };

                    for (const channelId of Object.keys(newMessagesByChannel)) {
                        const messages = newMessagesByChannel[channelId];
                        const index = messages.findIndex((m) => m.id === messageId);

                        if (index !== -1) {
                            newMessagesByChannel[channelId] = [
                                ...messages.slice(0, index),
                                { ...messages[index], ...updates },
                                ...messages.slice(index + 1),
                            ];
                            break;
                        }
                    }

                    return { messagesByChannel: newMessagesByChannel };
                });
            },

            deleteMessage: (channelId, messageId) => {
                set((state) => ({
                    messagesByChannel: {
                        ...state.messagesByChannel,
                        [channelId]: (state.messagesByChannel[channelId] || []).filter(
                            (m) => m.id !== messageId
                        ),
                    },
                }));
            },

            getChannelMessages: (channelId) => {
                return get().messagesByChannel[channelId] || [];
            },

            getMessage: (messageId) => {
                const allMessages = Object.values(get().messagesByChannel).flat();
                return allMessages.find((m) => m.id === messageId);
            },

            setPlayingMessage: (messageId) => {
                set({ playingMessageId: messageId });
            },

            setProcessing: (messageId, isProcessing) => {
                set((state) => {
                    const newSet = new Set(state.processingMessageIds);
                    if (isProcessing) {
                        newSet.add(messageId);
                    } else {
                        newSet.delete(messageId);
                    }
                    return { processingMessageIds: newSet };
                });
            },

            setSearchQuery: (query) => {
                set({ searchQuery: query });
            },

            setSearchResults: (results) => {
                set({ searchResults: results });
            },

            setLoading: (loading) => {
                set({ isLoading: loading });
            },

            setError: (error) => {
                set({ error });
            },

            clearChannelMessages: (channelId) => {
                set((state) => ({
                    messagesByChannel: {
                        ...state.messagesByChannel,
                        [channelId]: [],
                    },
                }));
            },

            clearAllMessages: () => {
                set({ messagesByChannel: {} });
            },
        }),
        {
            name: 'echolink-messages',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                messagesByChannel: state.messagesByChannel,
            }),
        }
    )
);

export default useMessageStore;
