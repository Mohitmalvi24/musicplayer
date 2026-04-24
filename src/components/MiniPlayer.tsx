import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Play, Pause, SkipForward } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

interface MiniPlayerProps {
    bottomOffset?: number;
}

const MiniPlayer: React.FC<MiniPlayerProps> = ({ bottomOffset = 0 }) => {
    const navigation = useNavigation<any>();
    const { currentSong, isPlaying, togglePlayPause, playNext, progress, duration } =
        usePlayerStore();

    if (!currentSong) {
        return null;
    }

    const getImageUrl = (song: Song) => {
        const image = song.image?.find((img) => img.quality === '150x150');
        return image?.url || song.image?.[0]?.url;
    };

    const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

    return (
        <View style={[styles.outerContainer, { bottom: bottomOffset }]}>
            <TouchableOpacity
                onPress={() => navigation.navigate('Player')}
                activeOpacity={0.9}
            >
                <BlurView intensity={80} tint="dark" style={styles.container}>
                    <View style={styles.content}>
                        <Image
                            source={{ uri: getImageUrl(currentSong) }}
                            style={styles.image}
                        />

                        <View style={styles.songInfo}>
                            <Text style={styles.songName} numberOfLines={1}>
                                {currentSong.name}
                            </Text>
                            <Text style={styles.artistName} numberOfLines={1}>
                                {currentSong.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown'}
                            </Text>
                        </View>

                        <View style={styles.controls}>
                            <TouchableOpacity
                                onPress={(e) => {
                                    e.stopPropagation();
                                    togglePlayPause();
                                }}
                                style={styles.playButton}
                            >
                                {isPlaying ? (
                                    <Pause size={20} color="#fff" fill="#fff" />
                                ) : (
                                    <Play size={20} color="#fff" fill="#fff" />
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={(e) => {
                                    e.stopPropagation();
                                    playNext();
                                }}
                                style={styles.controlButton}
                            >
                                <SkipForward size={22} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Visual Progress Bar at bottom of mini player */}
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
                    </View>
                </BlurView>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    outerContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        paddingHorizontal: 12,
        paddingBottom: 10,
        backgroundColor: 'transparent',
    },
    container: {
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            },
            android: {
                elevation: 8,
            },
        }),
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
    },
    image: {
        width: 44,
        height: 44,
        borderRadius: 12,
    },
    songInfo: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8,
    },
    songName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
    artistName: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        marginTop: 2,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    playButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 138, 0, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    controlButton: {
        padding: 6,
    },
    progressBar: {
        height: 2,
        backgroundColor: 'rgba(255,255,255,0.05)',
        width: '100%',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#FF8A00',
    },
});

export default MiniPlayer;
