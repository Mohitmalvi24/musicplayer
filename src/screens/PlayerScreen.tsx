import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Dimensions,
    StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
    ChevronDown,
    MoreVertical,
    Play,
    Pause,
    SkipBack,
    SkipForward,
    Shuffle,
    Repeat,
    Heart,
    ListMusic,
    Mic2,
    Timer,
    Cast,
    Check,
    Download,
    MinusCircle,
} from 'lucide-react-native';
import Slider from '@react-native-community/slider';
import * as FileSystem from 'expo-file-system/legacy';
import { ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

const { width } = Dimensions.get('window');

const PlayerScreen: React.FC = () => {
    const navigation = useNavigation();

    const [isDownloading, setIsDownloading] = useState(false);
    const {
        currentSong,
        isPlaying,
        progress,
        duration,
        repeatMode,
        shuffle,
        play,
        pause,
        togglePlayPause,
        playNext,
        playPrevious,
        toggleRepeat,
        toggleShuffle,
        seekToPosition,
        favorites,
        toggleFavorite,
        downloadedSongs,
        addDownload,
    } = usePlayerStore();

    const isFavorite = currentSong ? favorites.some(f => f.id === currentSong.id) : false;
    const isDownloaded = currentSong ? downloadedSongs.some(d => d.songId === currentSong.id) : false;

    const handleDownload = async () => {
        if (!currentSong) return;

        // Find download URL
        const qualities = ['320kbps', '160kbps', '96kbps', '48kbps', '12kbps'];
        let downloadUrl = currentSong.downloadUrl?.[0]?.url;
        for (const quality of qualities) {
            const download = currentSong.downloadUrl?.find((d) => d.quality === quality);
            if (download?.url) {
                downloadUrl = download.url;
                break;
            }
        }

        if (!downloadUrl) {
            Alert.alert('Error', 'No download URL available for this song.');
            return;
        }

        setIsDownloading(true);
        try {
            const fileName = `${currentSong.id}.mp3`;
            const downloadResumable = FileSystem.createDownloadResumable(
                downloadUrl,
                FileSystem.documentDirectory + fileName,
                {},
                (downloadProgress) => {
                    // Optional: handle progress
                }
            );

            const result = await downloadResumable.downloadAsync();
            if (result && result.uri) {
                addDownload(currentSong, result.uri);
                Alert.alert('Success', 'Song downloaded successfully!');
            }
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Download failed.');
        } finally {
            setIsDownloading(false);
        }
    };

    const handleSeek = (value: number) => {
        // Optimistic update if needed, but for now just command the seek
        seekToPosition(value);
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getImageUrl = (song: Song) => {
        const image = song.image?.find((img) => img.quality === '500x500');
        return image?.url || song.image?.[song.image.length - 1]?.url;
    };

    if (!currentSong) return null;

    return (
        <LinearGradient
            colors={['#2A2A2A', '#121212', '#000000']}
            style={styles.container}
        >
            <View style={{ flex: 1 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <ChevronDown size={28} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <MinusCircle size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Album Art */}
                <View style={styles.artworkContainer}>
                    <Image
                        source={{ uri: getImageUrl(currentSong) }}
                        style={styles.artwork}
                    />
                </View>

                {/* Song Info */}
                <View style={styles.songInfo}>
                    <View style={styles.titleRow}>
                        <View style={styles.textContainer}>
                            <Text style={styles.songName} numberOfLines={1}>
                                {currentSong.name}
                            </Text>
                            <Text style={styles.artistName} numberOfLines={1}>
                                {currentSong.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={() => toggleFavorite(currentSong)}>
                            <Heart
                                size={24}
                                color={isFavorite ? '#FF8A00' : '#fff'}
                                fill={isFavorite ? '#FF8A00' : 'none'}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressSection}>
                    <Slider
                        style={styles.slider}
                        minimumValue={0}
                        maximumValue={duration}
                        value={progress}
                        onSlidingComplete={handleSeek}
                        minimumTrackTintColor="#FF8A00"
                        maximumTrackTintColor="rgba(255,255,255,0.2)"
                        thumbTintColor="#FF8A00"
                    />
                    <View style={styles.timeContainer}>
                        <Text style={styles.timeText}>{formatTime(progress)}</Text>
                        <Text style={styles.timeText}>{formatTime(duration)}</Text>
                    </View>
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                    <TouchableOpacity onPress={toggleShuffle}>
                        <Shuffle
                            size={20}
                            color={shuffle ? '#FF8A00' : '#fff'}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={playPrevious}>
                        <SkipBack size={32} color="#fff" fill="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={togglePlayPause}
                        style={styles.playButton}
                    >
                        {isPlaying ? (
                            <Pause size={32} color="#fff" fill="#fff" />
                        ) : (
                            <Play size={32} color="#fff" fill="#fff" style={{ marginLeft: 4 }} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={playNext}>
                        <SkipForward size={32} color="#fff" fill="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={toggleRepeat}>
                        <Repeat
                            size={20}
                            color={repeatMode !== 'off' ? '#FF8A00' : '#fff'}
                        />
                    </TouchableOpacity>
                </View>

                {/* Footer Controls */}
                <View style={styles.footerActions}>
                    <TouchableOpacity>
                        <Mic2 size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Timer size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Timer size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDownload} disabled={isDownloading || !!isDownloaded}>
                        {isDownloading ? (
                            <ActivityIndicator size="small" color="#FF8A00" />
                        ) : isDownloaded ? (
                            <Check size={20} color="#FF8A00" />
                        ) : (
                            <Download size={20} color="#fff" />
                        )}
                    </TouchableOpacity>
                    {/* Navigation to Playlists Tab */}
                    <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Playlists' } as never)}>
                        <ListMusic size={20} color="#fff" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.lyricsButton}>
                    <ChevronDown size={14} color="#9ca3af" style={{ transform: [{ rotate: '180deg' }] }} />
                    <Text style={styles.lyricsText}>Lyrics</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    artworkContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
    },
    artwork: {
        width: width - 40,
        height: width - 40,
        borderRadius: 24,
    },
    songInfo: {
        paddingHorizontal: 20,
        marginTop: 20,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    textContainer: {
        flex: 1,
        marginRight: 10,
    },
    songName: {
        color: '#fff',
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    artistName: {
        color: '#9ca3af',
        fontSize: 16,
    },
    progressSection: {
        paddingHorizontal: 10,
        marginTop: 30,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    timeText: {
        color: '#9ca3af',
        fontSize: 12,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 30,
        marginTop: 40,
    },
    playButton: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FF8A00',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#FF8A00',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    footerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 40,
        marginTop: 40,
    },
    lyricsButton: {
        alignItems: 'center',
        marginTop: 30,
    },
    lyricsText: {
        color: '#9ca3af',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },
});

export default PlayerScreen;
