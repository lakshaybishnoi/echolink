/**
 * Channel Detail Screen
 * 
 * Shows channel info and active members when joining a frequency
 */

import { useCallback, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useChannel, useVoice } from '@/hooks';
import { VoiceWaveform } from '@/components';
import { colors, typography, spacing, radius, touch } from '@/lib/theme';
import type { Channel } from '@/lib/types';

// Mock channel data (in production, fetch from Supabase)
const MOCK_CHANNEL: Channel = {
    id: 'demo-channel',
    name: 'Demo Channel',
    frequency: '104.7',
    type: 'group',
    isPublic: false,
    createdBy: 'user1',
    members: ['user1', 'user2'],
    settings: {
        bitrate: 'standard',
        recordingEnabled: false,
        maxMembers: 10,
        spatialAudioEnabled: false,
    },
    createdAt: new Date().toISOString(),
};

// Mock members
const MOCK_MEMBERS = [
    { id: 'user1', name: 'John', isOnline: true, isSpeaking: false },
    { id: 'user2', name: 'Sarah', isOnline: true, isSpeaking: true },
    { id: 'user3', name: 'Mike', isOnline: false, isSpeaking: false },
];

export default function ChannelDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams<{ id: string }>();

    const { selectChannel, leaveChannel, activeChannel } = useChannel();
    const { isConnected, isMockMode, connectionState, joinChannel } = useVoice();

    const [isJoining, setIsJoining] = useState(false);
    const [channel] = useState<Channel>(MOCK_CHANNEL);

    // Join channel
    const handleJoinChannel = useCallback(async () => {
        setIsJoining(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            await selectChannel(channel);
            router.replace('/(tabs)/dial');
        } catch (error) {
            Alert.alert('Error', 'Failed to join channel');
        } finally {
            setIsJoining(false);
        }
    }, [channel, selectChannel, router]);

    // Leave channel
    const handleLeaveChannel = useCallback(async () => {
        Alert.alert(
            'Leave Channel',
            'Are you sure you want to leave this frequency?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Leave',
                    style: 'destructive',
                    onPress: async () => {
                        await leaveChannel();
                        router.back();
                    },
                },
            ]
        );
    }, [leaveChannel, router]);

    // Share channel
    const handleShare = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // TODO: Implement share link generation
        Alert.alert('Coming Soon', 'Share functionality will be available soon!');
    }, []);

    const isCurrentChannel = activeChannel?.id === id;

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    headerTitle: '',
                    headerStyle: { backgroundColor: colors.background.primary },
                    headerTintColor: colors.text.primary,
                    headerBackTitle: 'Back',
                }}
            />

            <SafeAreaView style={styles.container} edges={['bottom']}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Channel Header */}
                    <Animated.View
                        entering={FadeIn.delay(100)}
                        style={styles.header}
                    >
                        <View style={styles.channelIcon}>
                            <Text style={styles.channelEmoji}>
                                {channel.isPublic ? '📻' : '👥'}
                            </Text>
                        </View>

                        <Text style={styles.channelName}>{channel.name}</Text>

                        <View style={styles.frequencyBadge}>
                            <Text style={styles.frequencyText}>{channel.frequency} FM</Text>
                        </View>

                        {isMockMode && (
                            <Text style={styles.mockLabel}>Demo Mode</Text>
                        )}
                    </Animated.View>

                    {/* Connection Status */}
                    {isCurrentChannel && (
                        <Animated.View
                            entering={FadeInDown.delay(200)}
                            style={styles.connectedBanner}
                        >
                            <View style={styles.connectedDot} />
                            <Text style={styles.connectedText}>
                                Currently connected to this frequency
                            </Text>
                        </Animated.View>
                    )}

                    {/* Active Members */}
                    <Animated.View
                        entering={FadeInDown.delay(300)}
                        style={styles.section}
                    >
                        <Text style={styles.sectionTitle}>Active Members</Text>

                        <View style={styles.membersList}>
                            {MOCK_MEMBERS.map((member, index) => (
                                <View key={member.id} style={styles.memberItem}>
                                    <View style={styles.memberAvatar}>
                                        <Text style={styles.memberAvatarText}>
                                            {member.name.charAt(0)}
                                        </Text>
                                    </View>

                                    <View style={styles.memberInfo}>
                                        <Text style={styles.memberName}>{member.name}</Text>
                                        {member.isSpeaking ? (
                                            <View style={styles.speakingContainer}>
                                                <VoiceWaveform
                                                    isActive={true}
                                                    barCount={8}
                                                    height={12}
                                                    activeColor={colors.voice.speaking}
                                                />
                                            </View>
                                        ) : (
                                            <Text style={[
                                                styles.memberStatus,
                                                member.isOnline && styles.memberStatusOnline,
                                            ]}>
                                                {member.isOnline ? 'Listening' : 'Offline'}
                                            </Text>
                                        )}
                                    </View>

                                    <View style={[
                                        styles.statusIndicator,
                                        {
                                            backgroundColor: member.isOnline
                                                ? member.isSpeaking
                                                    ? colors.voice.speaking
                                                    : colors.voice.listening
                                                : colors.dial.inactive
                                        },
                                    ]} />
                                </View>
                            ))}
                        </View>
                    </Animated.View>

                    {/* Channel Settings */}
                    <Animated.View
                        entering={FadeInDown.delay(400)}
                        style={styles.section}
                    >
                        <Text style={styles.sectionTitle}>Channel Settings</Text>

                        <View style={styles.settingsCard}>
                            <View style={styles.settingRow}>
                                <Ionicons name="radio" size={20} color={colors.text.secondary} />
                                <Text style={styles.settingLabel}>Audio Quality</Text>
                                <Text style={styles.settingValue}>
                                    {channel.settings?.bitrate || 'Standard'}
                                </Text>
                            </View>

                            <View style={styles.settingRow}>
                                <Ionicons name="people" size={20} color={colors.text.secondary} />
                                <Text style={styles.settingLabel}>Max Members</Text>
                                <Text style={styles.settingValue}>
                                    {channel.settings?.maxMembers || 10}
                                </Text>
                            </View>

                            <View style={styles.settingRow}>
                                <Ionicons name="recording" size={20} color={colors.text.secondary} />
                                <Text style={styles.settingLabel}>Recording</Text>
                                <Text style={styles.settingValue}>
                                    {channel.settings?.recordingEnabled ? 'Enabled' : 'Disabled'}
                                </Text>
                            </View>
                        </View>
                    </Animated.View>
                </ScrollView>

                {/* Action Buttons */}
                <Animated.View
                    entering={FadeIn.delay(500)}
                    style={styles.actions}
                >
                    <TouchableOpacity
                        style={styles.shareButton}
                        onPress={handleShare}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="share-outline" size={20} color={colors.accent.primary} />
                        <Text style={styles.shareButtonText}>Share</Text>
                    </TouchableOpacity>

                    {isCurrentChannel ? (
                        <TouchableOpacity
                            style={[styles.joinButton, styles.leaveButton]}
                            onPress={handleLeaveChannel}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="exit-outline" size={20} color={colors.accent.error} />
                            <Text style={[styles.joinButtonText, styles.leaveButtonText]}>
                                Leave Channel
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={[styles.joinButton, isJoining && styles.joinButtonDisabled]}
                            onPress={handleJoinChannel}
                            disabled={isJoining}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="radio" size={20} color={colors.text.inverse} />
                            <Text style={styles.joinButtonText}>
                                {isJoining ? 'Connecting...' : 'Tune In'}
                            </Text>
                        </TouchableOpacity>
                    )}
                </Animated.View>
            </SafeAreaView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
    },
    channelIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.background.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    channelEmoji: {
        fontSize: 40,
    },
    channelName: {
        fontSize: typography.size.xxl,
        fontWeight: '700',
        color: colors.text.primary,
        marginBottom: spacing.sm,
    },
    frequencyBadge: {
        backgroundColor: colors.accent.primary,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: radius.full,
    },
    frequencyText: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.text.inverse,
    },
    mockLabel: {
        marginTop: spacing.sm,
        fontSize: typography.size.xs,
        color: colors.accent.tertiary,
        fontWeight: '500',
    },
    connectedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        marginHorizontal: spacing.lg,
        marginBottom: spacing.lg,
        padding: spacing.md,
        borderRadius: radius.lg,
        gap: spacing.sm,
    },
    connectedDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.voice.speaking,
    },
    connectedText: {
        fontSize: typography.size.sm,
        color: colors.voice.speaking,
        fontWeight: '500',
    },
    section: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.size.sm,
        fontWeight: '600',
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: spacing.sm,
    },
    membersList: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
    memberItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.glass.border,
        minHeight: touch.minTarget,
    },
    memberAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.accent.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    memberAvatarText: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.text.inverse,
    },
    memberInfo: {
        flex: 1,
        marginLeft: spacing.md,
    },
    memberName: {
        fontSize: typography.size.md,
        fontWeight: '500',
        color: colors.text.primary,
    },
    memberStatus: {
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    memberStatusOnline: {
        color: colors.voice.listening,
    },
    speakingContainer: {
        marginTop: 4,
    },
    statusIndicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    settingsCard: {
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        padding: spacing.md,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
        gap: spacing.md,
    },
    settingLabel: {
        flex: 1,
        fontSize: typography.size.md,
        color: colors.text.primary,
    },
    settingValue: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
        textTransform: 'capitalize',
    },
    actions: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        gap: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.glass.border,
    },
    shareButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: colors.background.secondary,
        borderRadius: radius.lg,
        gap: spacing.sm,
    },
    shareButtonText: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.accent.primary,
    },
    joinButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.md,
        backgroundColor: colors.accent.primary,
        borderRadius: radius.lg,
        gap: spacing.sm,
    },
    joinButtonDisabled: {
        opacity: 0.6,
    },
    joinButtonText: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.text.inverse,
    },
    leaveButton: {
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
    },
    leaveButtonText: {
        color: colors.accent.error,
    },
});
