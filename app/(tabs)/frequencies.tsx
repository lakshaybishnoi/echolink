/**
 * Frequencies Screen
 * 
 * List of contacts and public channels (frequencies)
 */

import { useCallback, useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { useChannelStore } from '@/stores';
import { colors, typography, spacing, radius, touch } from '@/lib/theme';
import type { Channel } from '@/lib/types';

// Mock data for demo
const MOCK_CHANNELS: Channel[] = [
    {
        id: '1',
        name: 'Best Friend Squad',
        frequency: '88.7',
        type: 'group',
        isPublic: false,
        createdBy: 'user1',
        members: ['user1', 'user2', 'user3'],
        settings: { bitrate: 'standard', recordingEnabled: false, maxMembers: 10, spatialAudioEnabled: false },
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        name: '#LeetCodeHelp',
        frequency: '95.5',
        type: 'public',
        isPublic: true,
        category: 'Tech',
        createdBy: 'system',
        members: [],
        settings: { bitrate: 'high', recordingEnabled: true, maxMembers: 100, spatialAudioEnabled: true },
        createdAt: new Date().toISOString(),
    },
    {
        id: '3',
        name: '#CiscoPrep',
        frequency: '101.3',
        type: 'public',
        isPublic: true,
        category: 'Tech',
        createdBy: 'system',
        members: [],
        settings: { bitrate: 'standard', recordingEnabled: false, maxMembers: 50, spatialAudioEnabled: false },
        createdAt: new Date().toISOString(),
    },
    {
        id: '4',
        name: 'Gaming Squad',
        frequency: '107.9',
        type: 'group',
        isPublic: false,
        createdBy: 'user1',
        members: ['user1', 'user4', 'user5'],
        settings: { bitrate: 'premium', recordingEnabled: false, maxMembers: 5, spatialAudioEnabled: true },
        createdAt: new Date().toISOString(),
    },
];

// Memoized channel item component
const ChannelItem = React.memo(function ChannelItem({
    channel,
    onPress,
    index,
}: {
    channel: Channel;
    onPress: (channel: Channel) => void;
    index: number;
}) {
    const handlePress = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress(channel);
    }, [channel, onPress]);

    return (
        <Animated.View entering={FadeInRight.delay(index * 50)}>
            <TouchableOpacity
                style={styles.channelItem}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                <View style={styles.channelIcon}>
                    <Text style={styles.channelEmoji}>
                        {channel.isPublic ? '📻' : '👥'}
                    </Text>
                </View>

                <View style={styles.channelInfo}>
                    <Text style={styles.channelName}>{channel.name}</Text>
                    <View style={styles.channelMeta}>
                        <Text style={styles.channelFrequency}>{channel.frequency} FM</Text>
                        {channel.isPublic && (
                            <View style={styles.publicBadge}>
                                <Text style={styles.publicBadgeText}>PUBLIC</Text>
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.channelAction}>
                    <View style={[
                        styles.statusDot,
                        { backgroundColor: channel.members.length > 0 ? colors.voice.speaking : colors.dial.inactive }
                    ]} />
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={colors.text.tertiary}
                    />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
});

import React from 'react';

export default function FrequenciesScreen() {
    const router = useRouter();
    const { setActiveChannel } = useChannelStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'private' | 'public'>('private');

    // Filter channels based on search and tab
    const filteredChannels = useMemo(() => {
        return MOCK_CHANNELS.filter((channel) => {
            const matchesSearch = channel.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesTab = activeTab === 'public' ? channel.isPublic : !channel.isPublic;
            return matchesSearch && matchesTab;
        });
    }, [searchQuery, activeTab]);

    const handleChannelPress = useCallback((channel: Channel) => {
        setActiveChannel(channel);
        router.push(`/channel/${channel.id}`);
    }, [setActiveChannel, router]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // Simulate refresh
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setRefreshing(false);
    }, []);

    const renderItem = useCallback(({ item, index }: { item: Channel; index: number }) => (
        <ChannelItem channel={item} onPress={handleChannelPress} index={index} />
    ), [handleChannelPress]);

    const keyExtractor = useCallback((item: Channel) => item.id, []);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Frequencies</Text>
                <TouchableOpacity style={styles.addButton}>
                    <Ionicons name="add" size={24} color={colors.accent.primary} />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={colors.text.tertiary} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search frequencies..."
                    placeholderTextColor={colors.text.tertiary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'private' && styles.tabActive]}
                    onPress={() => setActiveTab('private')}
                >
                    <Text style={[styles.tabText, activeTab === 'private' && styles.tabTextActive]}>
                        My Frequencies
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'public' && styles.tabActive]}
                    onPress={() => setActiveTab('public')}
                >
                    <Text style={[styles.tabText, activeTab === 'public' && styles.tabTextActive]}>
                        Public Channels
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Channel List */}
            <FlatList
                data={filteredChannels}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={colors.accent.primary}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyEmoji}>📡</Text>
                        <Text style={styles.emptyText}>No frequencies found</Text>
                        <Text style={styles.emptySubtext}>
                            {activeTab === 'public'
                                ? 'Explore public channels to join'
                                : 'Add friends to start talking'}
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
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.background.secondary,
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
    },
    searchInput: {
        flex: 1,
        color: colors.text.primary,
        fontSize: typography.size.md,
    },
    tabContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        gap: spacing.sm,
    },
    tab: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
        backgroundColor: colors.background.secondary,
    },
    tabActive: {
        backgroundColor: colors.accent.primary,
    },
    tabText: {
        fontSize: typography.size.sm,
        fontWeight: '500',
        color: colors.text.secondary,
    },
    tabTextActive: {
        color: colors.text.inverse,
    },
    listContent: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    channelItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        padding: spacing.md,
        marginBottom: spacing.sm,
        minHeight: touch.minTarget,
    },
    channelIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    channelEmoji: {
        fontSize: 24,
    },
    channelInfo: {
        flex: 1,
        marginLeft: spacing.md,
    },
    channelName: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.text.primary,
    },
    channelMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xxs,
        gap: spacing.sm,
    },
    channelFrequency: {
        fontSize: typography.size.sm,
        color: colors.accent.primary,
        fontWeight: '500',
    },
    publicBadge: {
        backgroundColor: colors.glass.highlight,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.sm,
    },
    publicBadgeText: {
        fontSize: typography.size.xs,
        color: colors.accent.primary,
        fontWeight: '600',
    },
    channelAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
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
