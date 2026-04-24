import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ActivityIndicator
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, Search, MoreHorizontal, Play, Shuffle, MoreVertical } from 'lucide-react-native';
import { api } from '../services/api';
import { Song, Album, Artist } from '../types';
import { usePlayerStore } from '../store/playerStore';

const AlbumDetailsScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { album } = route.params; // Expecting { album: Album }
    const [songs, setSongs] = useState<Song[]>([]);
    const [fullAlbum, setFullAlbum] = useState<Album | null>(null);
    const [loading, setLoading] = useState(true);
    const { setQueue, currentSong } = usePlayerStore();

    useEffect(() => {
        loadAlbumDetails();
    }, [album.id]);

    const loadAlbumDetails = async () => {
        try {
            setLoading(true);
            const result = await api.getAlbum(album.id);
            if (result.data) {
                setFullAlbum(result.data);
                if (result.data.songs) {
                    setSongs(result.data.songs);
                }
            }
        } catch (error) {
            console.error('Error loading album:', error);
        } finally {
            setLoading(false);
        }
    };

    const getImageUrl = (item: Song | Album, size: '150x150' | '500x500' = '500x500') => {
        const image = item.image?.find((img) => img.quality === size);
        return image?.url || item.image?.[0]?.url;
    };

    const handlePlay = () => {
        if (songs.length > 0) {
            setQueue(songs, 0);
            navigation.navigate('Player');
        }
    };

    const handleShuffle = () => {
        if (songs.length > 0) {
            const shuffled = [...songs].sort(() => Math.random() - 0.5);
            setQueue(shuffled, 0);
            navigation.navigate('Player');
        }
    };

    const handleSongPress = (song: Song, index: number) => {
        setQueue(songs, index);
        navigation.navigate('Player');
    };

    const renderSongItem = ({ item, index }: { item: Song; index: number }) => (
        <TouchableOpacity
            style={styles.songItem}
            onPress={() => handleSongPress(item, index)}
            activeOpacity={0.7}
        >
            <View style={styles.songImageContainer}>
                <Image
                    source={{ uri: getImageUrl(item, '150x150') }}
                    style={styles.songImage}
                />
                {currentSong?.id === item.id && (
                    <View style={styles.playingOverlay}>
                        <Play size={16} color="#FF8A00" fill="#FF8A00" />
                    </View>
                )}
            </View>
            <View style={styles.songInfo}>
                <Text style={styles.songName} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={styles.artistName} numberOfLines={1}>
                    {item.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                </Text>
            </View>
            <TouchableOpacity style={styles.playButton} onPress={() => handleSongPress(item, index)}>
                <Play size={20} color="#FF8A00" fill="#FF8A00" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const displayAlbum = fullAlbum || album;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#121212" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerRight}>
                    <TouchableOpacity style={styles.iconButton}>
                        <Search size={24} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <MoreHorizontal size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.profileSection}>
                    <Image
                        source={{ uri: getImageUrl(displayAlbum, '500x500') }}
                        style={styles.mainImage}
                    />
                    <Text style={styles.mainTitle} numberOfLines={2}>{displayAlbum.name}</Text>
                    <Text style={styles.mainArtist}>
                        {displayAlbum.artists?.primary?.map((a: Artist) => a.name).join(', ') || 'Unknown Artist'}
                    </Text>
                    <Text style={styles.statsText}>
                        1 Album  |  {songs.length || displayAlbum.songCount || 0} Songs
                    </Text>

                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.shuffleButton} onPress={handleShuffle}>
                            <Shuffle size={20} color="#fff" style={{ marginRight: 8 }} />
                            <Text style={styles.buttonText}>Shuffle</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.playAllButton} onPress={handlePlay}>
                            <Play size={20} color="#FF8A00" fill="#FF8A00" style={{ marginRight: 8 }} />
                            <Text style={styles.buttonText}>Play</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.songsSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Songs</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#FF8A00" style={{ marginTop: 20 }} />
                    ) : (
                        <View style={styles.songsList}>
                            {songs.map((item, index) => (
                                <View key={item.id}>
                                    {renderSongItem({ item, index })}
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>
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
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 10,
    },
    headerRight: {
        flexDirection: 'row',
        gap: 16,
    },
    iconButton: {
        padding: 4,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    profileSection: {
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 10,
    },
    mainImage: {
        width: 240,
        height: 240,
        borderRadius: 32,
        marginBottom: 24,
    },
    mainTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    mainArtist: {
        fontSize: 16,
        color: '#fff',
        marginBottom: 4,
        textAlign: 'center',
        opacity: 0.9,
    },
    statsText: {
        fontSize: 14,
        color: '#9ca3af',
        marginBottom: 24,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 16,
        width: '100%',
        paddingHorizontal: 10,
        marginBottom: 32,
    },
    shuffleButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FF8A00',
        borderRadius: 30,
        height: 56,
    },
    playAllButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 30,
        height: 56,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    songsSection: {
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    seeAll: {
        fontSize: 14,
        color: '#FF8A00',
    },
    songsList: {
        gap: 0,
    },
    songItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    songImageContainer: {
        width: 56,
        height: 56,
        borderRadius: 12,
        overflow: 'hidden',
    },
    songImage: {
        width: '100%',
        height: '100%',
    },
    playingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    songInfo: {
        flex: 1,
        marginLeft: 16,
    },
    songName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    artistName: {
        fontSize: 13,
        color: '#9ca3af',
    },
    playButton: {
        padding: 8,
        marginRight: 4,
    },
});

export default AlbumDetailsScreen;
