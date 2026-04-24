import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Trash2, Smartphone, Download, Play, ChevronRight } from 'lucide-react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { usePlayerStore } from '../store/playerStore';
import { Song } from '../types';

const SettingsScreen: React.FC = () => {
    const navigation = useNavigation();
    const { downloadedSongs, removeDownload, setCurrentSong, setQueue } = usePlayerStore();

    const handlePlayDownload = (song: Song, index: number) => {
        // Create a queue from downloaded songs
        const queue = downloadedSongs.map(d => d.song);
        setQueue(queue, index);
        setCurrentSong(song);
        navigation.navigate('Player' as never);
    };

    const handleDelete = async (songId: string, filePath: string) => {
        try {
            await FileSystem.deleteAsync(filePath, { idempotent: true });
            removeDownload(songId);
            Alert.alert('Deleted', 'Song removed from downloads.');
        } catch (error) {
            console.error('Error deleting file:', error);
            Alert.alert('Error', 'Could not delete file.');
        }
    };

    const getImageUrl = (song: Song) => {
        const image = song.image?.find((img) => img.quality === '150x150');
        return image?.url || song.image?.[0]?.url;
    };

    const renderDownloadItem = ({ item, index }: { item: typeof downloadedSongs[0]; index: number }) => (
        <TouchableOpacity
            style={styles.songItem}
            onPress={() => handlePlayDownload(item.song, index)}
        >
            <Image
                source={{ uri: getImageUrl(item.song) }}
                style={styles.songImage}
            />
            <View style={styles.songInfo}>
                <Text style={styles.songName} numberOfLines={1}>
                    {item.song.name}
                </Text>
                <Text style={styles.artistName} numberOfLines={1}>
                    {item.song.artists?.primary?.map((a) => a.name).join(', ')}
                </Text>
            </View>
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.songId, item.filePath)}
            >
                <Trash2 size={20} color="#ef4444" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Downloads</Text>
                <Text style={styles.headerSubtitle}>{downloadedSongs.length} Songs Available Offline</Text>
            </View>

            {downloadedSongs.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Download size={64} color="#333" />
                    <Text style={styles.emptyText}>No downloads yet</Text>
                    <Text style={styles.emptySubText}>
                        Download songs from the player to listen offline
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={downloadedSongs}
                    keyExtractor={(item) => item.songId}
                    renderItem={renderDownloadItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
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
        paddingBottom: 20,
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
    deleteButton: {
        padding: 8,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 50,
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
        paddingHorizontal: 40,
    },
    settingsSection: {
        marginTop: 'auto',
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        color: '#FF8A00',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A1A',
    },
    settingText: {
        color: '#fff',
        fontSize: 16,
    },
});

export default SettingsScreen;
