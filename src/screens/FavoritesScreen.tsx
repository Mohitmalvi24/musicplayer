import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Music2, Play } from 'lucide-react-native';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

const FavoritesScreen: React.FC = () => {
    const navigation = useNavigation();
    const { favorites, setCurrentSong, setQueue } = usePlayerStore();

    const handlePlayFavorite = (song: Song, index: number) => {
        // When playing from favorites, we might want to prioritize just this song
        // or set the whole favorites list as the queue?
        // Let's set the whole favorites list as queue for a better experience
        setQueue(favorites, index);
        setCurrentSong(song);
        navigation.navigate('Player' as never);
    };

    const getImageUrl = (song: Song) => {
        const image = song.image?.find((img) => img.quality === '150x150');
        return image?.url || song.image?.[0]?.url;
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const renderFavoriteItem = ({ item, index }: { item: Song; index: number }) => {
        return (
            <TouchableOpacity
                style={styles.songItem}
                onPress={() => handlePlayFavorite(item, index)}
                activeOpacity={0.7}
            >
                <Image
                    source={{ uri: getImageUrl(item) }}
                    style={styles.songImage}
                />

                <View style={styles.songInfo}>
                    <Text style={styles.songName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.artistName} numberOfLines={1}>
                        {item.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                    </Text>
                </View>

                <View style={styles.actions}>
                    <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
                    <TouchableOpacity
                        style={styles.playButton}
                        onPress={() => handlePlayFavorite(item, index)}
                    >
                        <Play size={20} color="#FF8A00" fill="#FF8A00" />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Favorites</Text>
                <Text style={styles.headerSubtitle}>{favorites.length} Songs</Text>
            </View>

            <FlatList
                data={favorites}
                keyExtractor={(item) => item.id}
                renderItem={renderFavoriteItem}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Music2 size={64} color="#333" />
                        <Text style={styles.emptyText}>No favorites yet</Text>
                        <Text style={styles.emptySubText}>
                            Heart songs in the player to see them here
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: '#121212',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    headerSubtitle: {
        color: '#9ca3af',
        fontSize: 14,
        fontWeight: '500',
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
    songImage: {
        width: 50,
        height: 50,
        borderRadius: 8,
    },
    songInfo: {
        flex: 1,
        marginLeft: 16,
    },
    songName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    artistName: {
        color: '#9ca3af',
        fontSize: 14,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    duration: {
        color: '#4B5563',
        fontSize: 12,
    },
    playButton: {
        padding: 8,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubText: {
        color: '#6B7280',
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
});

export default FavoritesScreen;
