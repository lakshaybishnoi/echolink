/**
 * History/Timeline Screen
 * 
 * Searchable voice message history with AI summaries
 */

import { useCallback, useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, Layout } from 'react-native-reanimated';
import React from 'react';

import { useSearch, useSummary } from '@/hooks';
import { useMessageStore, type EnhancedVoiceMessage } from '@/stores';
import { colors, typography, spacing, radius, touch } from '@/lib/theme';
import { formatRelativeTime, formatDuration } from '@/lib/utils';
import type { User } from '@/lib/types';

// Mock data for demo
const MOCK_MESSAGES: EnhancedVoiceMessage[] = [
    {
        id: '1',
        channelId: 'ch1',
        senderId: 'user2',
        sender: {
            id: 'user2',
            username: 'arjun',
            displayName: 'Arjun',
            status: 'online',
            createdAt: '',
            lastSeenAt: '',
        },
        transcript: 'Hey! Are you coming to the LPU canteen for lunch?',
        summary: 'Arjun is asking about lunch plans at LPU canteen.',
        duration: 8,
        isLive: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
        id: '2',
        channelId: 'ch2',
        senderId: 'user3',
        sender: {
            id: 'user3',
            username: 'sarah',
            displayName: 'Sarah',
            status: 'offline',
            createdAt: '',
            lastSeenAt: '',
        },
        transcript: 'The CISCO lab session has been moved to 3 PM. Don\'t forget your laptop.',
        summary: 'CISCO lab rescheduled to 3 PM. Laptop required.',
        duration: 12,
        isLive: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
        id: '3',
        channelId: 'ch1',
        senderId: 'user4',
        sender: {
            id: 'user4',
            username: 'mike',
            displayName: 'Mike',
            status: 'online',
            createdAt: '',
            lastSeenAt: '',
        },
        transcript: 'GG! Let\'s play another round of PUBG tonight around 9 PM?',
        summary: 'Mike wants to play PUBG at 9 PM.',
        duration: 5,
        isLive: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
        id: '4',
        channelId: 'ch1',
        senderId: 'user5',
        sender: {
            id: 'user5',
            username: 'priya',
            displayName: 'Priya',
            status: 'online',
            createdAt: '',
            lastSeenAt: '',
        },
        transcript: 'Can someone share the notes from yesterday\'s DSA lecture? I missed the class due to fever.',
        summary: 'Priya needs DSA lecture notes from yesterday.',
        duration: 9,
        isLive: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    },
];

// Memoized message item
const MessageItem = React.memo(function MessageItem({
    message,
    index,
    onPlay,
    onSummarize,
    isProcessing,
}: {
    message: EnhancedVoiceMessage;
    index: number;
    onPlay: (id: string) => void;
    onSummarize: (message: EnhancedVoiceMessage) => void;
    isProcessing: boolean;
}) {
    const handlePlay = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPlay(message.id);
    }, [message.id, onPlay]);

    const handleSummarize = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onSummarize(message);
    }, [message, onSummarize]);

    return (
        <Animated.View
            entering={FadeInDown.delay(index * 50)}
            layout={Layout.springify()}
            style={styles.messageItem}
        >
            {/* Header */}
            <View style={styles.messageHeader}>
                <View style={styles.senderInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {message.sender?.displayName?.charAt(0) || '?'}
                        </Text>
                    </View>
                    <View>
                        <Text style={styles.senderName}>
                            {message.sender?.displayName || 'Unknown'}
                        </Text>
                        <Text style={styles.timestamp}>
                            {formatRelativeTime(message.createdAt)}
                        </Text>
                    </View>
                </View>

                <View style={styles.statusBadge}>
                    {message.isLive ? (
                        <View style={styles.liveBadge}>
                            <Ionicons name="headset" size={10} color={colors.voice.speaking} />
                            <Text style={styles.liveBadgeText}>LIVE</Text>
                        </View>
                    ) : (
                        <View style={styles.missedBadge}>
                            <Ionicons name="notifications-off" size={10} color={colors.accent.secondary} />
                            <Text style={styles.missedBadgeText}>MISSED</Text>
                        </View>
                    )}
                </View>
            </View>

            {/* AI Summary (highlighted for missed messages) */}
            {!message.isLive && message.summary && (
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryHeader}>
                        <Ionicons name="sparkles" size={14} color={colors.accent.tertiary} />
                        <Text style={styles.summaryLabel}>AI Recap</Text>
                    </View>
                    <Text style={styles.summaryText}>{message.summary}</Text>
                </View>
            )}

            {/* Transcript */}
            {message.transcript && (
                <View style={styles.transcriptContainer}>
                    <Text style={styles.transcript}>"{message.transcript}"</Text>
                </View>
            )}

            {/* Actions */}
            <View style={styles.actionsRow}>
                {/* Playback */}
                <View style={styles.playbackContainer}>
                    <TouchableOpacity style={styles.playButton} onPress={handlePlay}>
                        <Ionicons name="play" size={14} color={colors.text.inverse} />
                    </TouchableOpacity>
                    <View style={styles.waveformPlaceholder}>
                        {Array.from({ length: 16 }).map((_, i) => (
                            <View
                                key={i}
                                style={[
                                    styles.waveBar,
                                    { height: 4 + Math.random() * 12 },
                                ]}
                            />
                        ))}
                    </View>
                    <Text style={styles.duration}>{formatDuration(message.duration)}</Text>
                </View>

                {/* Summarize button (for messages without summary) */}
                {!message.summary && message.transcript && (
                    <TouchableOpacity
                        style={styles.summarizeButton}
                        onPress={handleSummarize}
                        disabled={isProcessing}
                    >
                        {isProcessing ? (
                            <ActivityIndicator size="small" color={colors.accent.tertiary} />
                        ) : (
                            <>
                                <Ionicons name="sparkles-outline" size={14} color={colors.accent.tertiary} />
                                <Text style={styles.summarizeText}>Summarize</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}
            </View>
        </Animated.View>
    );
});

export default function HistoryScreen() {
    const { query, results, isSearching, search, clearSearch } = useSearch();
    const { generateRecap, isSummarizing } = useSummary();
    const { processingMessageIds, addMessage, updateMessage } = useMessageStore();

    const [showRecap, setShowRecap] = useState(false);
    const [recapText, setRecapText] = useState<string | null>(null);

    // Use mock data for now, would come from useMessageStore in production
    const messages = useMemo(() => {
        if (query && results.length > 0) {
            const resultIds = new Set(results.map((r) => r.messageId));
            return MOCK_MESSAGES.filter((m) => resultIds.has(m.id));
        }
        return MOCK_MESSAGES;
    }, [query, results]);

    // Handle play
    const handlePlay = useCallback((messageId: string) => {
        // TODO: Implement audio playback
        console.log('Play message:', messageId);
    }, []);

    // Handle summarize
    const handleSummarize = useCallback(async (message: EnhancedVoiceMessage) => {
        if (!message.transcript) return;

        // In production, this would call useSummary hook
        // For demo, we'll update with a mock summary
        updateMessage(message.id, {
            summary: `AI Summary: ${message.transcript.substring(0, 50)}...`,
        });
    }, [updateMessage]);

    // Handle recap generation
    const handleGenerateRecap = useCallback(async () => {
        setShowRecap(true);
        const recap = await generateRecap('ch1');
        setRecapText(recap || 'Unable to generate recap');
    }, [generateRecap]);

    const renderItem = useCallback(
        ({ item, index }: { item: EnhancedVoiceMessage; index: number }) => (
            <MessageItem
                message={item}
                index={index}
                onPlay={handlePlay}
                onSummarize={handleSummarize}
                isProcessing={processingMessageIds.has(item.id)}
            />
        ),
        [handlePlay, handleSummarize, processingMessageIds]
    );

    const keyExtractor = useCallback((item: EnhancedVoiceMessage) => item.id, []);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Timeline</Text>
                <TouchableOpacity
                    style={styles.recapButton}
                    onPress={handleGenerateRecap}
                >
                    <Ionicons name="sparkles" size={18} color={colors.accent.tertiary} />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={colors.text.tertiary} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search messages, keywords..."
                    placeholderTextColor={colors.text.tertiary}
                    value={query}
                    onChangeText={search}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={clearSearch}>
                        <Ionicons name="close-circle" size={20} color={colors.text.tertiary} />
                    </TouchableOpacity>
                )}
                {isSearching && (
                    <ActivityIndicator size="small" color={colors.accent.primary} />
                )}
            </View>

            {/* Recap Banner */}
            {showRecap && (
                <Animated.View
                    entering={FadeIn}
                    style={styles.recapBanner}
                >
                    <View style={styles.recapHeader}>
                        <View style={styles.recapTitleRow}>
                            <Ionicons name="sparkles" size={16} color={colors.accent.tertiary} />
                            <Text style={styles.recapTitle}>AI Recap</Text>
                        </View>
                        <TouchableOpacity onPress={() => setShowRecap(false)}>
                            <Ionicons name="close" size={20} color={colors.text.tertiary} />
                        </TouchableOpacity>
                    </View>
                    {isSummarizing ? (
                        <View style={styles.recapLoading}>
                            <ActivityIndicator color={colors.accent.tertiary} />
                            <Text style={styles.recapLoadingText}>Generating recap...</Text>
                        </View>
                    ) : (
                        <Text style={styles.recapText}>{recapText}</Text>
                    )}
                </Animated.View>
            )}

            {/* Messages List */}
            <FlatList
                data={messages}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyEmoji}>🔍</Text>
                        <Text style={styles.emptyText}>
                            {query ? 'No messages found' : 'No messages yet'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            {query ? 'Try a different search term' : 'Start talking to see your history'}
                        </Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    title: {
        fontSize: typography.size.xxl,
        fontWeight: '700',
        color: colors.text.primary,
    },
    recapButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        height: 48,
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    searchInput: {
        flex: 1,
        color: colors.text.primary,
        fontSize: typography.size.md,
    },
    recapBanner: {
        backgroundColor: 'rgba(255, 215, 0, 0.08)',
        marginHorizontal: spacing.lg,
        marginBottom: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.2)',
    },
    recapHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
    },
    recapTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    recapTitle: {
        fontSize: typography.size.sm,
        fontWeight: '600',
        color: colors.accent.tertiary,
    },
    recapLoading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    recapLoadingText: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
    },
    recapText: {
        fontSize: typography.size.md,
        color: colors.text.primary,
        lineHeight: 22,
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    messageItem: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
    },
    messageHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.sm,
    },
    senderInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.accent.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: colors.text.inverse,
        fontSize: typography.size.md,
        fontWeight: '600',
    },
    senderName: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.text.primary,
    },
    timestamp: {
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
    },
    statusBadge: {
        flexDirection: 'row',
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.sm,
    },
    liveBadgeText: {
        fontSize: typography.size.xs,
        color: colors.voice.speaking,
        fontWeight: '600',
    },
    missedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255, 51, 102, 0.1)',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.sm,
    },
    missedBadgeText: {
        fontSize: typography.size.xs,
        color: colors.accent.secondary,
        fontWeight: '600',
    },
    summaryContainer: {
        backgroundColor: 'rgba(255, 215, 0, 0.08)',
        padding: spacing.sm,
        borderRadius: radius.md,
        marginBottom: spacing.sm,
    },
    summaryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.xxs,
    },
    summaryLabel: {
        fontSize: typography.size.xs,
        fontWeight: '600',
        color: colors.accent.tertiary,
    },
    summaryText: {
        fontSize: typography.size.sm,
        color: colors.text.primary,
        lineHeight: 18,
    },
    transcriptContainer: {
        marginBottom: spacing.sm,
    },
    transcript: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
        fontStyle: 'italic',
        lineHeight: 20,
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    playbackContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        flex: 1,
    },
    playButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: colors.accent.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    waveformPlaceholder: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 20,
        gap: 2,
    },
    waveBar: {
        width: 2,
        backgroundColor: colors.dial.track,
        borderRadius: 1,
    },
    duration: {
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        minWidth: 32,
        textAlign: 'right',
    },
    summarizeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        borderRadius: radius.sm,
    },
    summarizeText: {
        fontSize: typography.size.xs,
        color: colors.accent.tertiary,
        fontWeight: '500',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xxxl,
    },
    emptyEmoji: {
        fontSize: 48,
        marginBottom: spacing.md,
    },
    emptyText: {
        fontSize: typography.size.lg,
        fontWeight: '600',
        color: colors.text.primary,
    },
    emptySubtext: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
        marginTop: spacing.xs,
    },
});
