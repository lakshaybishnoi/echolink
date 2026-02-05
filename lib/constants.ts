/**
 * EchoLink Constants
 */

// API endpoints (will be replaced with actual values)
export const API = {
    SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
    AGORA_APP_ID: process.env.EXPO_PUBLIC_AGORA_APP_ID || '',
    OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_API_KEY || '',
    ELEVENLABS_API_KEY: process.env.EXPO_PUBLIC_ELEVENLABS_API_KEY || '',
} as const;

// AI Model settings
export const AI = {
    WHISPER_MODEL: 'whisper-1',
    GPT_MODEL: 'gpt-4o-mini',

    // Transcription settings
    MAX_AUDIO_SIZE_MB: 25,
    SUPPORTED_AUDIO_FORMATS: ['m4a', 'mp3', 'wav', 'webm'],

    // Summary settings
    MAX_SUMMARY_LENGTH: 100,
    MAX_RECAP_MESSAGES: 20,

    // Translation (ElevenLabs)
    DEFAULT_VOICE_ID: 'EXAVITQu4vr4xnSDxMaL', // Rachel voice
} as const;

// Audio settings
export const AUDIO = {
    SAMPLE_RATE: 44100,
    CHANNELS: 1,
    BIT_DEPTH: 16,

    // Bitrates (kbps)
    BITRATE_STANDARD: 32,
    BITRATE_HIGH: 64,
    BITRATE_PREMIUM: 128,

    // Voice detection
    VOICE_THRESHOLD: 0.02,
    SILENCE_DURATION: 1500, // ms before considered silent

    // Agora settings
    AGORA_CHANNEL_PROFILE: 'COMMUNICATION',
    AGORA_AUDIO_SCENARIO: 'CHATROOM',
} as const;

// Push-to-talk settings
export const PTT = {
    MIN_HOLD_DURATION: 200,   // ms - prevent accidental taps
    MAX_DURATION: 60000,      // ms - 60 second max voice message
    DOUBLE_TAP_WINDOW: 300,   // ms - for toggle mode
    HAPTIC_INTERVAL: 50,      // ms - haptic pulse while recording
} as const;

// Quiet Zone defaults
export const QUIET_ZONE = {
    DEFAULT_RADIUS: 100,      // meters
    MAX_RADIUS: 1000,         // meters
    MIN_RADIUS: 25,           // meters
    LOCATION_ACCURACY: 'high' as const,
} as const;

// Burning Links
export const BURNING_LINK = {
    DEFAULT_EXPIRY: 3600,     // seconds (1 hour)
    MAX_EXPIRY: 86400,        // seconds (24 hours)
    DEFAULT_MAX_USES: 1,
    MAX_USES_LIMIT: 10,
} as const;

// UI Constants
export const UI = {
    // Dial settings
    DIAL_SIZE: 280,
    DIAL_ROTATION_RANGE: 270, // degrees
    DIAL_TICK_COUNT: 12,

    // PTT Button
    PTT_BUTTON_SIZE: 88,
    PTT_RIPPLE_SIZE: 120,

    // Animation
    SPRING_CONFIG: {
        damping: 15,
        stiffness: 150,
        mass: 0.5,
    },

    // Waveform
    WAVEFORM_BARS: 32,
    WAVEFORM_MIN_HEIGHT: 4,
    WAVEFORM_MAX_HEIGHT: 40,
} as const;

// Storage keys
export const STORAGE_KEYS = {
    AUTH_TOKEN: 'echolink_auth_token',
    USER_SETTINGS: 'echolink_user_settings',
    QUIET_ZONES: 'echolink_quiet_zones',
    VOICE_HISTORY_CACHE: 'echolink_voice_history',
    LAST_CHANNEL: 'echolink_last_channel',
} as const;

// Error codes
export const ERROR_CODES = {
    // Auth errors
    AUTH_INVALID_CREDENTIALS: 'AUTH_001',
    AUTH_SESSION_EXPIRED: 'AUTH_002',
    AUTH_NOT_AUTHENTICATED: 'AUTH_003',

    // Voice errors
    VOICE_MIC_PERMISSION_DENIED: 'VOICE_001',
    VOICE_CONNECTION_FAILED: 'VOICE_002',
    VOICE_CHANNEL_FULL: 'VOICE_003',

    // Location errors
    LOCATION_PERMISSION_DENIED: 'LOC_001',
    LOCATION_UNAVAILABLE: 'LOC_002',

    // Network errors
    NETWORK_OFFLINE: 'NET_001',
    NETWORK_TIMEOUT: 'NET_002',
} as const;

// Deep link prefixes
export const DEEP_LINKS = {
    CHANNEL: 'echolink://channel/',
    INVITE: 'echolink://invite/',
    PROFILE: 'echolink://profile/',
} as const;
