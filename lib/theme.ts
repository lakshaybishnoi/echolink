/**
 * EchoLink Design System
 * 
 * A premium, dark-first theme inspired by analog radio aesthetics
 * with neon accents and glassmorphism effects.
 */

// Color Palette - OLED optimized, battery-friendly dark theme
export const colors = {
    // Base colors (dark theme - primary)
    background: {
        primary: '#0A0A0F',      // Deep space black
        secondary: '#12121A',    // Elevated surface
        tertiary: '#1A1A25',     // Cards, modals
        elevated: '#222230',     // Hover states
    },

    // Accent colors - Neon radio dial inspired
    accent: {
        primary: '#00F0FF',      // Cyan - main brand
        secondary: '#FF3366',    // Hot pink - notifications
        tertiary: '#FFD700',     // Gold - premium features
        success: '#00FF88',      // Neon green - online/active
        warning: '#FF9500',      // Orange - caution
        error: '#FF3B30',        // Red - errors
    },

    // Text colors
    text: {
        primary: '#FFFFFF',
        secondary: '#A0A0B0',
        tertiary: '#606070',
        inverse: '#0A0A0F',
    },

    // Frequency dial colors (vintage analog feel)
    dial: {
        glow: '#00F0FF',
        track: '#2A2A35',
        active: '#00F0FF',
        inactive: '#404050',
        marker: '#FFD700',
    },

    // Voice indicator colors
    voice: {
        speaking: '#00FF88',
        listening: '#00F0FF',
        muted: '#FF3B30',
        idle: '#606070',
    },

    // Overlay/Glass effects
    glass: {
        background: 'rgba(18, 18, 26, 0.85)',
        border: 'rgba(255, 255, 255, 0.1)',
        highlight: 'rgba(0, 240, 255, 0.1)',
    },
} as const;

// Typography - System fonts with fallbacks
export const typography = {
    family: {
        regular: 'System',
        medium: 'System',
        bold: 'System',
        mono: 'SpaceMono', // For frequency numbers
    },

    size: {
        xs: 11,
        sm: 13,
        md: 15,
        lg: 17,
        xl: 20,
        xxl: 24,
        xxxl: 32,
        display: 48,
        hero: 64,
    },

    lineHeight: {
        tight: 1.2,
        normal: 1.5,
        relaxed: 1.75,
    },
} as const;

// Spacing - 4px base scale
export const spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
} as const;

// Touch targets - Platform minimum compliance
export const touch = {
    minTarget: 48,        // Minimum touch target (48dp Android, 44pt iOS)
    minSpacing: 8,        // Minimum spacing between targets
    thumbZone: {
        easy: 88,           // Bottom section - primary CTAs
        medium: 180,        // Middle section
        hard: 280,          // Top section - less frequent actions
    },
} as const;

// Border radius
export const radius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    full: 9999,
} as const;

// Shadows - Subtle glow effects
export const shadows = {
    sm: {
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    md: {
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    lg: {
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    glow: {
        shadowColor: colors.accent.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
    },
} as const;

// Animation durations
export const animation = {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: {
        damping: 15,
        stiffness: 150,
        mass: 0.5,
    },
} as const;

// Haptic patterns
export const haptics = {
    light: 'light' as const,
    medium: 'medium' as const,
    heavy: 'heavy' as const,
    success: 'success' as const,
    warning: 'warning' as const,
    error: 'error' as const,
    dial: {
        tick: 'light' as const,
        select: 'medium' as const,
        lock: 'heavy' as const,
    },
    ptt: {
        start: 'medium' as const,
        end: 'light' as const,
        pulse: 'light' as const,
    },
} as const;

// Export combined theme
export const theme = {
    colors,
    typography,
    spacing,
    touch,
    radius,
    shadows,
    animation,
    haptics,
} as const;

export type Theme = typeof theme;
export default theme;
