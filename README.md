# EchoLink

![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)
![Platform](https://img.shields.io/badge/platform-Android-3DDC84?style=flat-square&logo=android&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/license-Private-red?style=flat-square)

A modern push-to-talk voice communication app built with React Native and Expo. EchoLink brings the nostalgic feel of walkie-talkies to the digital age with AI-powered features.

## Features

- **Push-to-Talk Voice** - Real-time voice communication using Agora SDK
- **Analog Dial Interface** - Unique retro-inspired channel selection
- **Voice Waveform Visualization** - Live audio visualization during calls
- **AI Transcription** - Speech-to-text powered by OpenAI Whisper
- **Smart Summaries** - AI-generated message summaries using GPT-4
- **Frequency Channels** - Create and join voice channels
- **Message History** - Browse past conversations with transcriptions
- **Quiet Zones** - Location-based auto-silence using geofencing
- **Haptic Feedback** - Tactile responses for enhanced UX
- **Cross-Platform** - Works on iOS, Android, and Web

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Expo SDK 54 |
| UI | React Native |
| Navigation | Expo Router |
| State | Zustand |
| Voice | Agora RTC |
| Backend | Supabase |
| AI | OpenAI (Whisper + GPT-4) |
| TTS | ElevenLabs |

## Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator / Android Emulator (or physical device)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/echolink.git
cd echolink
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file and add your API keys:

```bash
cp .env.example .env.local
```

Required environment variables:

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `EXPO_PUBLIC_AGORA_APP_ID` | Agora.io App ID for voice calls |
| `EXPO_PUBLIC_OPENAI_API_KEY` | OpenAI API key for transcription |
| `EXPO_PUBLIC_ELEVENLABS_API_KEY` | ElevenLabs key for voice synthesis |

### 4. Start the development server

```bash
npm start
```

Or run on a specific platform:

```bash
npm run ios      # iOS Simulator
npm run android  # Android Emulator
npm run web      # Web Browser
```

## Project Structure

```
echolink/
├── app/                    # Expo Router screens
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Main tab navigation
│   │   ├── dial.tsx       # Analog dial interface
│   │   ├── frequencies.tsx # Channel browser
│   │   ├── history.tsx    # Message history
│   │   └── profile.tsx    # User settings
│   └── channel/           # Active channel view
├── components/
│   ├── audio/             # Audio visualization
│   └── dial/              # Dial UI components
├── hooks/                 # React hooks
│   ├── useChannel.ts      # Channel logic
│   ├── useVoice.ts        # Voice recording
│   ├── useTranscription.ts # AI transcription
│   └── useSummary.ts      # AI summaries
├── services/
│   ├── ai/                # OpenAI integration
│   ├── audio/             # Audio processing
│   └── voice/             # Agora voice SDK
├── stores/                # Zustand state stores
│   ├── channel.store.ts
│   ├── message.store.ts
│   ├── settings.store.ts
│   └── voice.store.ts
└── lib/                   # Utilities & constants
```

## Permissions

The app requires the following permissions:

**iOS:**
- Microphone access (push-to-talk)
- Location access (Quiet Zones)

**Android:**
- `RECORD_AUDIO`
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `VIBRATE`

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Run on iOS |
| `npm run android` | Run on Android |
| `npm run web` | Run on web browser |
| `npm run lint` | Run ESLint |
| `npm test` | Run tests |

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.

---

Built with React Native and Expo
