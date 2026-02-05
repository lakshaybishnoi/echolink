/**
 * EchoLink Type Definitions
 */

// User types
export interface User {
    id: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    status: UserStatus;
    createdAt: string;
    lastSeenAt: string;
}

export type UserStatus = 'online' | 'offline' | 'busy' | 'quiet';

// Channel/Frequency types
export interface Channel {
    id: string;
    name: string;
    description?: string;
    type: ChannelType;
    frequency: string;        // e.g., "104.7" - visual display
    createdBy: string;
    members: string[];
    isPublic: boolean;
    category?: string;        // For public channels: "LeetCodeHelp", "Gaming"
    iconUrl?: string;
    settings: ChannelSettings;
    createdAt: string;
}

export type ChannelType = 'private' | 'group' | 'public';

export interface ChannelSettings {
    bitrate: 'standard' | 'high' | 'premium';
    recordingEnabled: boolean;
    maxMembers: number;
    spatialAudioEnabled: boolean;
}

// Message types
export interface VoiceMessage {
    id: string;
    channelId: string;
    senderId: string;
    sender?: User;            // Optional for pending messages
    audioUrl?: string;        // Stored audio clip
    transcript?: string;      // AI-generated transcript
    summary?: string;         // AI-generated summary
    duration: number;         // Duration in seconds
    isLive: boolean;          // Was listened live?
    createdAt: string;
}

// Voice state
export interface VoiceState {
    isTalking: boolean;
    isListening: boolean;
    isMuted: boolean;
    currentChannelId: string | null;
    audioLevel: number;       // 0-1 for visualization
    spatialPosition?: SpatialPosition;
}

export interface SpatialPosition {
    x: number;                // -1 (left) to 1 (right)
    y: number;                // -1 (behind) to 1 (front)
    z: number;                // -1 (below) to 1 (above)
}

// Settings types
export interface UserSettings {
    // Audio settings
    audioFilter: AudioFilter;
    hapticStyle: HapticStyle;
    speakerMode: SpeakerMode;

    // Privacy settings
    quietZones: QuietZone[];
    earSenseEnabled: boolean;

    // Appearance
    theme: 'dark' | 'light' | 'system';
    skin: AppSkin;
}

export type AudioFilter =
    | 'none'
    | 'radio'
    | 'cockpit'
    | 'submarine'
    | 'vintage'
    | 'cyberpunk';

export type HapticStyle =
    | 'default'
    | 'tactical'
    | 'subtle'
    | 'intense';

export type SpeakerMode = 'auto' | 'speaker' | 'earpiece';

export type AppSkin =
    | 'default'
    | 'tactical'
    | 'cyberpunk'
    | 'vintage'
    | 'minimal';

// Quiet Zone (geofencing)
export interface QuietZone {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    radius: number;           // Meters
    isActive: boolean;
    behavior: QuietZoneBehavior;
}

export type QuietZoneBehavior = 'silence' | 'text-only' | 'vibrate-only';

// Burning Link (temporary invite)
export interface BurningLink {
    id: string;
    channelId: string;
    createdBy: string;
    expiresAt: string;
    maxUses: number;
    usedCount: number;
    isActive: boolean;
}

// Navigation types for Expo Router
export type RootStackParamList = {
    '(auth)': undefined;
    '(tabs)': undefined;
    'channel/[id]': { id: string };
    'overlay/squad': undefined;
};

// API Response types
export interface ApiResponse<T> {
    data: T | null;
    error: ApiError | null;
    success: boolean;
}

export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, unknown>;
}
