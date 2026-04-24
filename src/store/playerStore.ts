// Zustand store for Player State Management
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../types';

interface PlayerStore {
    // State
    currentSong: Song | null;
    isPlaying: boolean;
    queue: Song[];
    currentIndex: number;
    progress: number;
    duration: number;
    repeatMode: 'off' | 'one' | 'all';
    shuffle: boolean;
    volume: number;

    // Actions
    setCurrentSong: (song: Song) => void;
    play: () => void;
    pause: () => void;
    togglePlayPause: () => void;
    setProgress: (progress: number) => void;
    setDuration: (duration: number) => void;

    // Queue management
    addToQueue: (song: Song) => void;
    removeFromQueue: (index: number) => void;
    clearQueue: () => void;
    setQueue: (songs: Song[], startIndex?: number) => void;
    reorderQueue: (from: number, to: number) => void;

    // Navigation
    playNext: () => void;
    playPrevious: () => void;
    skipTo: (index: number) => void;

    // Modes
    toggleRepeat: () => void;
    toggleShuffle: () => void;
    setVolume: (volume: number) => void;

    // Seek control
    seekPosition: number | null;
    seekToPosition: (position: number) => void;

    // Favorites
    favorites: Song[];
    toggleFavorite: (song: Song) => void;

    // Downloads
    downloadedSongs: { songId: string; filePath: string; song: Song }[];
    addDownload: (song: Song, filePath: string) => void;
    removeDownload: (songId: string) => void;

    // Utility
    reset: () => void;
}

const initialState = {
    currentSong: null,
    isPlaying: false,
    queue: [],
    currentIndex: 0,
    progress: 0,
    duration: 0,
    repeatMode: 'off' as const,
    shuffle: false,
    volume: 1,
    seekPosition: null,
    favorites: [],
    downloadedSongs: [],
};

export const usePlayerStore = create<PlayerStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            setCurrentSong: (song: Song) => {
                set({ currentSong: song, progress: 0 });
            },

            play: () => set({ isPlaying: true }),
            pause: () => set({ isPlaying: false }),
            togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),

            setProgress: (progress: number) => set({ progress }),
            setDuration: (duration: number) => set({ duration }),

            addToQueue: (song: Song) => {
                set((state) => ({
                    queue: [...state.queue, song],
                }));
            },

            removeFromQueue: (index: number) => {
                set((state) => {
                    const newQueue = [...state.queue];
                    newQueue.splice(index, 1);

                    // Adjust currentIndex if needed
                    let newIndex = state.currentIndex;
                    if (index < state.currentIndex) {
                        newIndex = state.currentIndex - 1;
                    } else if (index === state.currentIndex && index >= newQueue.length) {
                        newIndex = Math.max(0, newQueue.length - 1);
                    }

                    return {
                        queue: newQueue,
                        currentIndex: newIndex,
                        currentSong: newQueue[newIndex] || null,
                    };
                });
            },

            clearQueue: () => {
                set({ queue: [], currentIndex: 0, currentSong: null, isPlaying: false });
            },

            setQueue: (songs: Song[], startIndex: number = 0) => {
                set({
                    queue: songs,
                    currentIndex: startIndex,
                    currentSong: songs[startIndex] || null,
                    progress: 0,
                });
            },

            reorderQueue: (from: number, to: number) => {
                set((state) => {
                    const newQueue = [...state.queue];
                    const [removed] = newQueue.splice(from, 1);
                    newQueue.splice(to, 0, removed);

                    // Adjust currentIndex
                    let newIndex = state.currentIndex;
                    if (from === state.currentIndex) {
                        newIndex = to;
                    } else if (from < state.currentIndex && to >= state.currentIndex) {
                        newIndex = state.currentIndex - 1;
                    } else if (from > state.currentIndex && to <= state.currentIndex) {
                        newIndex = state.currentIndex + 1;
                    }

                    return { queue: newQueue, currentIndex: newIndex };
                });
            },

            playNext: () => {
                const { queue, currentIndex, repeatMode, shuffle } = get();
                if (queue.length === 0) return;

                let nextIndex: number;

                if (shuffle) {
                    nextIndex = Math.floor(Math.random() * queue.length);
                } else {
                    nextIndex = currentIndex + 1;
                    if (nextIndex >= queue.length) {
                        if (repeatMode === 'all') {
                            nextIndex = 0;
                        } else {
                            set({ isPlaying: false });
                            return;
                        }
                    }
                }

                set({
                    currentIndex: nextIndex,
                    currentSong: queue[nextIndex],
                    progress: 0,
                });
            },

            playPrevious: () => {
                const { queue, currentIndex, progress } = get();
                if (queue.length === 0) return;

                // If more than 3 seconds into the song, restart it
                if (progress > 3000) {
                    set({ progress: 0 });
                    return;
                }

                const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
                set({
                    currentIndex: prevIndex,
                    currentSong: queue[prevIndex],
                    progress: 0,
                });
            },

            skipTo: (index: number) => {
                const { queue } = get();
                if (index >= 0 && index < queue.length) {
                    set({
                        currentIndex: index,
                        currentSong: queue[index],
                        progress: 0,
                    });
                }
            },

            toggleRepeat: () => {
                set((state) => {
                    const modes: Array<'off' | 'one' | 'all'> = ['off', 'one', 'all'];
                    const currentModeIndex = modes.indexOf(state.repeatMode);
                    const nextMode = modes[(currentModeIndex + 1) % modes.length];
                    return { repeatMode: nextMode };
                });
            },

            toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

            setVolume: (volume: number) => set({ volume }),

            setVolume: (volume: number) => set({ volume }),

            seekToPosition: (position: number | null) => set({ seekPosition: position }),

            toggleFavorite: (song: Song) => {
                set((state) => {
                    const exists = state.favorites.some((f) => f.id === song.id);
                    if (exists) {
                        return { favorites: state.favorites.filter((f) => f.id !== song.id) };
                    } else {
                        return { favorites: [...state.favorites, song] };
                    }
                });
            },

            addDownload: (song, filePath) => {
                set((state) => ({
                    downloadedSongs: [
                        ...state.downloadedSongs.filter((d) => d.songId !== song.id), // Prevent duplicates
                        { songId: song.id, filePath, song },
                    ],
                }));
            },

            removeDownload: (songId) => {
                set((state) => ({
                    downloadedSongs: state.downloadedSongs.filter((d) => d.songId !== songId),
                }));
            },

            reset: () => set(initialState),
        }),
        {
            name: 'player-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                queue: state.queue,
                currentIndex: state.currentIndex,
                currentSong: state.currentSong,
                repeatMode: state.repeatMode,
                shuffle: state.shuffle,
                volume: state.volume,
                favorites: state.favorites,
                downloadedSongs: state.downloadedSongs,
            }),
        }
    )
);
