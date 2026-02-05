/**
 * OpenAI Service
 * 
 * Handles AI-powered features using OpenAI APIs:
 * - Whisper STT (Speech-to-Text)
 * - GPT-4 Summarization
 * - Smart search
 */

import { API, AI } from '@/lib/constants';

// Types
export interface TranscriptionResult {
    text: string;
    duration: number;
    language?: string;
    segments?: TranscriptSegment[];
}

export interface TranscriptSegment {
    id: number;
    start: number;
    end: number;
    text: string;
}

export interface SummaryResult {
    summary: string;
    keyPoints: string[];
    actionItems?: string[];
    sentiment?: 'positive' | 'neutral' | 'negative';
}

export interface AIError {
    code: string;
    message: string;
}

// Check if OpenAI is configured
const isConfigured = (): boolean => {
    return !!API.OPENAI_API_KEY && API.OPENAI_API_KEY !== 'your_openai_api_key_here';
};

class OpenAIService {
    private apiKey: string;
    private baseUrl = 'https://api.openai.com/v1';
    private isMockMode: boolean;

    constructor() {
        this.apiKey = API.OPENAI_API_KEY;
        this.isMockMode = !isConfigured();

        if (this.isMockMode) {
            console.warn('[OpenAI] Running in mock mode - no API key configured');
        }
    }

    /**
     * Transcribe audio using Whisper
     */
    async transcribe(audioBlob: Blob): Promise<TranscriptionResult> {
        if (this.isMockMode) {
            // Return mock transcription for development
            return this.getMockTranscription();
        }

        try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'audio.m4a');
            formData.append('model', AI.WHISPER_MODEL);
            formData.append('response_format', 'verbose_json');
            formData.append('timestamp_granularities[]', 'segment');

            const response = await fetch(`${this.baseUrl}/audio/transcriptions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Transcription failed');
            }

            const data = await response.json();

            return {
                text: data.text,
                duration: data.duration,
                language: data.language,
                segments: data.segments?.map((seg: any) => ({
                    id: seg.id,
                    start: seg.start,
                    end: seg.end,
                    text: seg.text,
                })),
            };
        } catch (error) {
            console.error('[OpenAI] Transcription error:', error);
            throw error;
        }
    }

    /**
     * Transcribe from audio URI (for React Native)
     */
    async transcribeFromUri(audioUri: string): Promise<TranscriptionResult> {
        if (this.isMockMode) {
            return this.getMockTranscription();
        }

        try {
            // Fetch the audio file
            const response = await fetch(audioUri);
            const blob = await response.blob();

            return this.transcribe(blob);
        } catch (error) {
            console.error('[OpenAI] Error loading audio file:', error);
            throw error;
        }
    }

    /**
     * Summarize text using GPT-4
     */
    async summarize(text: string, options?: {
        maxLength?: number;
        extractActionItems?: boolean;
        analyzeSentiment?: boolean;
    }): Promise<SummaryResult> {
        if (this.isMockMode) {
            return this.getMockSummary(text);
        }

        const { maxLength = 100, extractActionItems = true, analyzeSentiment = true } = options || {};

        const systemPrompt = `You are a voice message summarizer. Create concise, helpful summaries.
Rules:
- Keep summaries under ${maxLength} words
- Extract key points as bullet points
- ${extractActionItems ? 'Identify any action items or requests' : ''}
- ${analyzeSentiment ? 'Detect overall sentiment' : ''}
- Focus on what matters to someone who missed the message`;

        const userPrompt = `Summarize this voice message transcript:

"${text}"

Respond in JSON format:
{
  "summary": "One-sentence summary",
  "keyPoints": ["point 1", "point 2"],
  ${extractActionItems ? '"actionItems": ["action 1"],' : ''}
  ${analyzeSentiment ? '"sentiment": "positive|neutral|negative"' : ''}
}`;

        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: AI.GPT_MODEL,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt },
                    ],
                    response_format: { type: 'json_object' },
                    temperature: 0.3,
                    max_tokens: 500,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || 'Summarization failed');
            }

            const data = await response.json();
            const content = JSON.parse(data.choices[0].message.content);

            return {
                summary: content.summary,
                keyPoints: content.keyPoints || [],
                actionItems: content.actionItems,
                sentiment: content.sentiment,
            };
        } catch (error) {
            console.error('[OpenAI] Summarization error:', error);
            throw error;
        }
    }

    /**
     * Generate a quick recap of multiple messages
     */
    async generateRecap(messages: Array<{ sender: string; text: string; timestamp: string }>): Promise<string> {
        if (this.isMockMode) {
            return this.getMockRecap(messages);
        }

        const messagesText = messages
            .map((m) => `[${m.sender}]: ${m.text}`)
            .join('\n');

        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: AI.GPT_MODEL,
                    messages: [
                        {
                            role: 'system',
                            content: 'You summarize voice message conversations. Be concise and casual.',
                        },
                        {
                            role: 'user',
                            content: `Give me a quick 1-2 sentence recap of what was discussed:\n\n${messagesText}`,
                        },
                    ],
                    temperature: 0.5,
                    max_tokens: 150,
                }),
            });

            if (!response.ok) {
                throw new Error('Recap generation failed');
            }

            const data = await response.json();
            return data.choices[0].message.content.trim();
        } catch (error) {
            console.error('[OpenAI] Recap error:', error);
            throw error;
        }
    }

    /**
     * Smart search through transcripts
     */
    async semanticSearch(query: string, transcripts: Array<{ id: string; text: string }>): Promise<string[]> {
        if (this.isMockMode) {
            // Simple keyword matching for mock mode
            const lowerQuery = query.toLowerCase();
            return transcripts
                .filter((t) => t.text.toLowerCase().includes(lowerQuery))
                .map((t) => t.id);
        }

        // For production, we'd use embeddings API
        // For now, use GPT to find relevant matches
        try {
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: 'You help find relevant messages. Return only the IDs of messages that match the query.',
                        },
                        {
                            role: 'user',
                            content: `Query: "${query}"\n\nMessages:\n${transcripts.map((t) => `[${t.id}]: ${t.text}`).join('\n')}\n\nReturn matching IDs as JSON array.`,
                        },
                    ],
                    response_format: { type: 'json_object' },
                    temperature: 0,
                }),
            });

            if (!response.ok) {
                throw new Error('Search failed');
            }

            const data = await response.json();
            const result = JSON.parse(data.choices[0].message.content);
            return result.ids || [];
        } catch (error) {
            console.error('[OpenAI] Search error:', error);
            // Fallback to simple search
            const lowerQuery = query.toLowerCase();
            return transcripts
                .filter((t) => t.text.toLowerCase().includes(lowerQuery))
                .map((t) => t.id);
        }
    }

    /**
     * Check if running in mock mode
     */
    isMock(): boolean {
        return this.isMockMode;
    }

    // Mock data generators
    private getMockTranscription(): TranscriptionResult {
        const mockTexts = [
            "Hey, are you coming to the canteen for lunch today?",
            "The meeting has been rescheduled to 3 PM. Don't forget your laptop.",
            "Just finished the project. Let me know if you need any changes.",
            "GG! Want to play another round tonight?",
        ];

        return {
            text: mockTexts[Math.floor(Math.random() * mockTexts.length)],
            duration: 5 + Math.random() * 10,
            language: 'en',
        };
    }

    private getMockSummary(text: string): SummaryResult {
        return {
            summary: `Summary: ${text.substring(0, 50)}...`,
            keyPoints: ['Key point from the message'],
            actionItems: text.includes('?') ? ['Respond to the question'] : undefined,
            sentiment: 'neutral',
        };
    }

    private getMockRecap(messages: Array<{ sender: string; text: string }>): string {
        const senders = [...new Set(messages.map((m) => m.sender))];
        return `${senders.join(' and ')} discussed various topics in ${messages.length} messages.`;
    }
}

// Export singleton
export const openAIService = new OpenAIService();
export default openAIService;
