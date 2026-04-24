import React, { useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

const MusicPlayerControllerComponent: React.FC = () => {
    const {
        currentSong,
        isPlaying,
        seekPosition,
        volume,
        repeatMode,
        playNext,
        setProgress,
        setDuration,
        seekToPosition,
        pause: pauseStore,
        play: playStore,
    } = usePlayerStore();

    const { downloadedSongs } = usePlayerStore();

    const getAudioUrl = (song: Song | null) => {
        if (!song) return null;

        // Check if downloaded
        const downloaded = downloadedSongs.find(d => d.songId === song.id);
        if (downloaded) {
            return downloaded.filePath;
        }

        const qualities = ['320kbps', '160kbps', '96kbps', '48kbps', '12kbps'];
        for (const quality of qualities) {
            const download = song.downloadUrl?.find((d) => d.quality === quality);
            if (download?.url) return download.url;
        }
        return song.downloadUrl?.[0]?.url || null;
    };

    const player = useAudioPlayer(getAudioUrl(currentSong));
    const status = useAudioPlayerStatus(player);

    // Initial Setup
    useEffect(() => {
        let mounted = true;

        async function setupAudio() {
            try {
                await setAudioModeAsync({
                    allowsRecording: false,
                    shouldPlayInBackground: true,
                    playsInSilentMode: true,
                    interruptionMode: 'duckOthers',
                    shouldRouteThroughEarpiece: false,
                });
            } catch (e) {
                console.warn('Error setting audio mode', e);
            }
        }

        setupAudio();

        return () => { mounted = false; };
    }, []);

    // Handle Song Changes
    useEffect(() => {
        const url = getAudioUrl(currentSong);
        if (url) {
            player.replace(url);
            // If already playing, continue playing new song
            if (isPlaying) {
                player.play();
            }
        }
        // Dont pause if no URL, just wait?
        // Actually, if currentSong becomes null, player stops naturally?
    }, [currentSong?.id, downloadedSongs]); // Only re-run if song ID or download status changes

    // Sync Play/Pause State from Store to Player
    useEffect(() => {
        if (status.isLoaded) {
            if (isPlaying && !status.playing) {
                player.play();
            } else if (!isPlaying && status.playing) {
                player.pause();
            }
        }
    }, [isPlaying, status.isLoaded, status.playing]);

    // Update Progress/Duration in Store
    useEffect(() => {
        if (status.isLoaded) {
            setProgress(status.currentTime * 1000);
            setDuration(status.duration * 1000);

            if (status.didJustFinish) {
                handleSongEnd();
            }
        }
    }, [status.currentTime, status.duration, status.didJustFinish, status.isLoaded]);

    // Handle Seeking
    useEffect(() => {
        if (seekPosition !== null && status.isLoaded) {
            player.seekTo(seekPosition / 1000);
            seekToPosition(null);
        }
    }, [seekPosition, status.isLoaded]);

    const handleSongEnd = () => {
        if (repeatMode === 'one') {
            player.seekTo(0);
            player.play();
        } else {
            playNext();
        }
    };

    return null; // Headless component
};

const MusicPlayerController = React.memo(MusicPlayerControllerComponent);
export default MusicPlayerController;
