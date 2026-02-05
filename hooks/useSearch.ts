/**
 * useSearch Hook
 * 
 * Hook for searching through voice message transcripts
 */

import { useCallback, useState, useEffect, useMemo } from 'react';
import { openAIService } from '@/services/ai';
import { useMessageStore } from '@/stores';
import { debounce } from '@/lib/utils';

interface UseSearchReturn {
    // State
    query: string;
    results: SearchResult[];
    isSearching: boolean;
    error: string | null;

    // Actions
    search: (query: string) => void;
    clearSearch: () => void;
    searchSemantic: (query: string) => Promise<void>;
}

interface SearchResult {
    messageId: string;
    channelId: string;
    text: string;
    highlight: string;
    sender?: string;
    timestamp: string;
}

export function useSearch(): UseSearchReturn {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { messagesByChannel, setSearchQuery, setSearchResults } = useMessageStore();

    /**
     * Get all messages as flat array
     */
    const allMessages = useMemo(() => {
        return Object.entries(messagesByChannel).flatMap(([channelId, messages]) =>
            messages.map((m) => ({ ...m, channelId }))
        );
    }, [messagesByChannel]);

    /**
     * Simple keyword search (local, fast)
     */
    const performLocalSearch = useCallback((searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }

        const lowerQuery = searchQuery.toLowerCase();

        const matches = allMessages
            .filter((m) =>
                m.transcript?.toLowerCase().includes(lowerQuery) ||
                m.summary?.toLowerCase().includes(lowerQuery)
            )
            .map((m) => {
                const text = m.transcript || m.summary || '';
                const matchIndex = text.toLowerCase().indexOf(lowerQuery);

                // Create highlight snippet
                const start = Math.max(0, matchIndex - 30);
                const end = Math.min(text.length, matchIndex + searchQuery.length + 30);
                const highlight = (start > 0 ? '...' : '') +
                    text.slice(start, end) +
                    (end < text.length ? '...' : '');

                return {
                    messageId: m.id,
                    channelId: m.channelId,
                    text: text,
                    highlight,
                    sender: m.sender?.displayName,
                    timestamp: m.createdAt,
                };
            });

        setResults(matches);
        setSearchResults(matches.map((r) => r.messageId));
    }, [allMessages, setSearchResults]);

    /**
     * Debounced search
     */
    const debouncedSearch = useMemo(
        () => debounce(performLocalSearch, 300),
        [performLocalSearch]
    );

    /**
     * Main search function
     */
    const search = useCallback((newQuery: string) => {
        setQuery(newQuery);
        setSearchQuery(newQuery);
        debouncedSearch(newQuery);
    }, [debouncedSearch, setSearchQuery]);

    /**
     * Clear search
     */
    const clearSearch = useCallback(() => {
        setQuery('');
        setResults([]);
        setSearchQuery('');
        setSearchResults([]);
        setError(null);
    }, [setSearchQuery, setSearchResults]);

    /**
     * Semantic search using AI
     */
    const searchSemantic = useCallback(async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            return;
        }

        setIsSearching(true);
        setError(null);

        try {
            const transcripts = allMessages
                .filter((m) => m.transcript)
                .map((m) => ({
                    id: m.id,
                    text: m.transcript || '',
                }));

            const matchingIds = await openAIService.semanticSearch(searchQuery, transcripts);

            const matches = allMessages
                .filter((m) => matchingIds.includes(m.id))
                .map((m) => ({
                    messageId: m.id,
                    channelId: m.channelId,
                    text: m.transcript || m.summary || '',
                    highlight: m.transcript?.slice(0, 100) || '',
                    sender: m.sender?.displayName,
                    timestamp: m.createdAt,
                }));

            setResults(matches);
            setSearchResults(matches.map((r) => r.messageId));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Search failed';
            setError(errorMessage);
        } finally {
            setIsSearching(false);
        }
    }, [allMessages, setSearchResults]);

    return {
        query,
        results,
        isSearching,
        error,
        search,
        clearSearch,
        searchSemantic,
    };
}

export default useSearch;
