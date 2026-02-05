/**
 * Main Tabs Layout
 * Bottom tab navigation for the main app experience
 */

import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { colors, spacing, radius } from '@/lib/theme';

type TabIconProps = {
    name: keyof typeof Ionicons.glyphMap;
    focused: boolean;
};

function TabIcon({ name, focused }: TabIconProps) {
    return (
        <View style={[styles.iconContainer, focused && styles.iconContainerFocused]}>
            <Ionicons
                name={name}
                size={24}
                color={focused ? colors.accent.primary : colors.text.tertiary}
            />
            {focused && <View style={styles.activeIndicator} />}
        </View>
    );
}

export default function TabsLayout() {
    const handleTabPress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarShowLabel: true,
                tabBarLabelStyle: styles.tabLabel,
                tabBarActiveTintColor: colors.accent.primary,
                tabBarInactiveTintColor: colors.text.tertiary,
                tabBarHideOnKeyboard: true,
            }}
            screenListeners={{
                tabPress: handleTabPress,
            }}
        >
            <Tabs.Screen
                name="dial"
                options={{
                    title: 'Dial',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon name={focused ? 'radio' : 'radio-outline'} focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="frequencies"
                options={{
                    title: 'Frequencies',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon name={focused ? 'list' : 'list-outline'} focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'Timeline',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon name={focused ? 'time' : 'time-outline'} focused={focused} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ focused }) => (
                        <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: colors.background.secondary,
        borderTopWidth: 1,
        borderTopColor: colors.glass.border,
        height: Platform.OS === 'ios' ? 88 : 64,
        paddingTop: spacing.xs,
        paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.sm,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '500',
        marginTop: 2,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 48,
        height: 32,
    },
    iconContainerFocused: {
        // Can add glow effect here
    },
    activeIndicator: {
        position: 'absolute',
        bottom: -4,
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.accent.primary,
    },
});
