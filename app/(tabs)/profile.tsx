/**
 * Profile/Settings Screen
 * 
 * User profile and app configuration
 */

import { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useUserStore, useSettingsStore } from '@/stores';
import { supabase } from '@/lib/supabase';
import { colors, typography, spacing, radius, touch } from '@/lib/theme';

type SettingRowProps = {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    value?: string;
    isSwitch?: boolean;
    switchValue?: boolean;
    onSwitchChange?: (value: boolean) => void;
    onPress?: () => void;
    showChevron?: boolean;
    iconColor?: string;
};

function SettingRow({
    icon,
    title,
    subtitle,
    value,
    isSwitch,
    switchValue,
    onSwitchChange,
    onPress,
    showChevron = true,
    iconColor = colors.accent.primary,
}: SettingRowProps) {
    const handlePress = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
    }, [onPress]);

    return (
        <TouchableOpacity
            style={styles.settingRow}
            onPress={handlePress}
            disabled={isSwitch}
            activeOpacity={0.7}
        >
            <View style={[styles.settingIcon, { backgroundColor: `${iconColor}20` }]}>
                <Ionicons name={icon} size={20} color={iconColor} />
            </View>

            <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
            </View>

            <View style={styles.settingAction}>
                {value && <Text style={styles.settingValue}>{value}</Text>}
                {isSwitch && onSwitchChange && (
                    <Switch
                        value={switchValue}
                        onValueChange={(val) => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            onSwitchChange(val);
                        }}
                        trackColor={{ false: colors.dial.track, true: colors.accent.primary }}
                        thumbColor={colors.text.primary}
                    />
                )}
                {showChevron && !isSwitch && (
                    <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
                )}
            </View>
        </TouchableOpacity>
    );
}

export default function ProfileScreen() {
    const router = useRouter();
    const { user, logout: logoutStore } = useUserStore();
    const {
        earSenseEnabled,
        setEarSenseEnabled,
        audioFilter,
        hapticStyle,
    } = useSettingsStore();

    const handleLogout = useCallback(async () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        await supabase.auth.signOut();
                        logoutStore();
                        router.replace('/(auth)/login');
                    },
                },
            ]
        );
    }, [logoutStore, router]);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Profile</Text>
                </View>

                {/* User Card */}
                <View style={styles.userCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user?.displayName?.charAt(0) || '?'}
                        </Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
                        <Text style={styles.userHandle}>@{user?.username || 'unknown'}</Text>
                    </View>
                    <View style={styles.statusIndicator}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>Online</Text>
                    </View>
                </View>

                {/* Audio Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Audio</Text>
                    <View style={styles.sectionContent}>
                        <SettingRow
                            icon="mic"
                            title="Voice Filter"
                            value={audioFilter === 'none' ? 'Natural' : audioFilter}
                            onPress={() => {/* Open voice filter picker */ }}
                        />
                        <SettingRow
                            icon="volume-high"
                            title="Haptic Style"
                            value={hapticStyle}
                            onPress={() => {/* Open haptic picker */ }}
                        />
                    </View>
                </View>

                {/* Privacy Settings */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Privacy & Social Manners</Text>
                    <View style={styles.sectionContent}>
                        <SettingRow
                            icon="ear"
                            title="Ear-Sense Playback"
                            subtitle="Auto-switch to earpiece when phone is raised"
                            isSwitch
                            switchValue={earSenseEnabled}
                            onSwitchChange={setEarSenseEnabled}
                            showChevron={false}
                        />
                        <SettingRow
                            icon="location"
                            title="Quiet Zones"
                            subtitle="Manage your ghost zones"
                            onPress={() => {/* Navigate to quiet zones */ }}
                            iconColor={colors.accent.secondary}
                        />
                        <SettingRow
                            icon="link"
                            title="Burning Links"
                            subtitle="Create temporary invite links"
                            onPress={() => {/* Navigate to burning links */ }}
                            iconColor={colors.accent.warning}
                        />
                    </View>
                </View>

                {/* Appearance */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Appearance</Text>
                    <View style={styles.sectionContent}>
                        <SettingRow
                            icon="color-palette"
                            title="App Skin"
                            value="Default"
                            onPress={() => {/* Open skin picker */ }}
                            iconColor={colors.accent.tertiary}
                        />
                        <SettingRow
                            icon="moon"
                            title="Theme"
                            value="Dark"
                            onPress={() => {/* Open theme picker */ }}
                        />
                    </View>
                </View>

                {/* Account */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account</Text>
                    <View style={styles.sectionContent}>
                        <SettingRow
                            icon="notifications"
                            title="Notifications"
                            onPress={() => {/* Navigate to notifications */ }}
                        />
                        <SettingRow
                            icon="shield-checkmark"
                            title="Security"
                            onPress={() => {/* Navigate to security */ }}
                        />
                        <SettingRow
                            icon="help-circle"
                            title="Help & Support"
                            onPress={() => {/* Navigate to help */ }}
                        />
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                    activeOpacity={0.7}
                >
                    <Ionicons name="log-out" size={20} color={colors.accent.error} />
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                {/* App Version */}
                <Text style={styles.version}>EchoLink v1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    title: {
        fontSize: typography.size.xxl,
        fontWeight: '700',
        color: colors.text.primary,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
        padding: spacing.lg,
        borderRadius: radius.xl,
        marginBottom: spacing.xl,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.accent.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: typography.size.xl,
        fontWeight: '700',
        color: colors.text.inverse,
    },
    userInfo: {
        flex: 1,
        marginLeft: spacing.md,
    },
    userName: {
        fontSize: typography.size.lg,
        fontWeight: '600',
        color: colors.text.primary,
    },
    userHandle: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
        marginTop: spacing.xxs,
    },
    statusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.background.tertiary,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.voice.speaking,
    },
    statusText: {
        fontSize: typography.size.xs,
        color: colors.voice.speaking,
        fontWeight: '500',
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.size.sm,
        fontWeight: '600',
        color: colors.text.tertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginHorizontal: spacing.lg,
        marginBottom: spacing.sm,
    },
    sectionContent: {
        backgroundColor: colors.background.secondary,
        marginHorizontal: spacing.lg,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        minHeight: touch.minTarget,
        borderBottomWidth: 1,
        borderBottomColor: colors.glass.border,
    },
    settingIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    settingContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    settingTitle: {
        fontSize: typography.size.md,
        color: colors.text.primary,
        fontWeight: '500',
    },
    settingSubtitle: {
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        marginTop: spacing.xxs,
    },
    settingAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    settingValue: {
        fontSize: typography.size.sm,
        color: colors.text.secondary,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        marginHorizontal: spacing.lg,
        marginTop: spacing.md,
        padding: spacing.lg,
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
        borderRadius: radius.lg,
    },
    logoutText: {
        fontSize: typography.size.md,
        fontWeight: '600',
        color: colors.accent.error,
    },
    version: {
        textAlign: 'center',
        fontSize: typography.size.xs,
        color: colors.text.tertiary,
        marginVertical: spacing.xl,
    },
});
