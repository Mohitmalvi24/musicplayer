import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, X, Trash2, Music2 } from 'lucide-react-native';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

const QueueScreen: React.FC = () => {
    const navigation = useNavigation();
    const {
        queue,
        currentIndex,
        currentSong,
        skipTo,
        removeFromQueue,
        clearQueue,
    } = usePlayerStore();

    const getImageUrl = (song: Song) => {
        const image = song.image?.find((img) => img.quality === '150x150');
        return image?.url || song.image?.[0]?.url;
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const renderSongItem = ({ item, index }: { item: Song; index: number }) => {
        const isCurrentSong = index === currentIndex;

        return (
            <TouchableOpacity
                style={[styles.songItem, isCurrentSong && styles.currentSong]}
                onPress={() => skipTo(index)}
                activeOpacity={0.7}
            >
                <View style={styles.indexContainer}>
                    {isCurrentSong ? (
                        <View style={styles.playingBarContainer}>
                            <View style={[styles.playingBar, { height: 12 }]} />
                            <View style={[styles.playingBar, { height: 18 }]} />
                            <View style={[styles.playingBar, { height: 10 }]} />
                        </View>
                    ) : (
                        <Text style={styles.indexText}>{String(index + 1).padStart(2, '0')}</Text>
                    )}
                </View>

                <Image
                    source={{ uri: getImageUrl(item) }}
                    style={styles.songImage}
                />

                <View style={styles.songInfo}>
                    <Text
                        style={[styles.songName, isCurrentSong && styles.currentSongText]}
                        numberOfLines={1}
                    >
                        {item.name}
                    </Text>
                    <Text style={styles.artistName} numberOfLines={1}>
                        {item.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                    </Text>
                </View>

                <View style={styles.actions}>
                    <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
                    <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => removeFromQueue(index)}
                    >
                        <Trash2 size={18} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={{ flex: 1 }}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ChevronLeft size={28} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Playing Queue</Text>
                    <TouchableOpacity onPress={clearQueue} style={styles.clearButton}>
                        <Trash2 size={24} color="#ef4444" />
                    </TouchableOpacity>
                </View>

                {currentSong && (
                    <View style={styles.nowPlayingSection}>
                        <Text style={styles.sectionTitle}>Now Playing</Text>
                        <View style={styles.nowPlayingCard}>
                            <Image
                                source={{ uri: getImageUrl(currentSong) }}
                                style={styles.nowPlayingImage}
                            />
                            <View style={styles.nowPlayingInfo}>
                                <Text style={styles.nowPlayingName} numberOfLines={1}>
                                    {currentSong.name}
                                </Text>
                                <Text style={styles.nowPlayingArtist} numberOfLines={1}>
                                    {currentSong.artists?.primary?.map((a) => a.name).join(', ')}
                                </Text>
                            </View>
                            <Music2 size={24} color="#FF8A00" />
                        </View>
                    </View>
                )}

                <View style={styles.upNextHeader}>
                    <Text style={styles.sectionTitle}>Up Next</Text>
                    <Text style={styles.queueCount}>{queue.length} songs</Text>
                </View>

                <FlatList
                    data={queue}
                    keyExtractor={(item, index) => `${item.id}-${index}`}
                    renderItem={renderSongItem}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Music2 size={64} color="#333" />
                            <Text style={styles.emptyText}>Queue is empty</Text>
                        </View>
                    }
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                />
            </View>
        </View>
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
        paddingVertical: 16,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    clearButton: {
        padding: 4,
    },
    nowPlayingSection: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    nowPlayingCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    nowPlayingImage: {
        width: 50,
        height: 50,
        borderRadius: 10,
    },
    nowPlayingInfo: {
        flex: 1,
        marginLeft: 16,
    },
    nowPlayingName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    nowPlayingArtist: {
        color: '#9ca3af',
        fontSize: 13,
    },
    upNextHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 8,
    },
    queueCount: {
        color: '#FF8A00',
        fontSize: 12,
        fontWeight: 'bold',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    songItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A1A',
    },
    currentSong: {
        backgroundColor: 'rgba(255, 138, 0, 0.05)',
    },
    indexContainer: {
        width: 30,
        alignItems: 'center',
    },
    indexText: {
        color: '#4B5563',
        fontSize: 13,
        fontWeight: '600',
    },
    playingBarContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 2,
        height: 18,
    },
    playingBar: {
        width: 3,
        backgroundColor: '#FF8A00',
        borderRadius: 2,
    },
    songImage: {
        width: 44,
        height: 44,
        borderRadius: 8,
        marginLeft: 12,
    },
    songInfo: {
        flex: 1,
        marginLeft: 16,
    },
    songName: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    currentSongText: {
        color: '#FF8A00',
    },
    artistName: {
        color: '#6B7280',
        fontSize: 13,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    duration: {
        color: '#4B5563',
        fontSize: 12,
    },
    removeButton: {
        padding: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 100,
    },
    emptyText: {
        color: '#4B5563',
        fontSize: 16,
        marginTop: 16,
    },
});

export default QueueScreen;
