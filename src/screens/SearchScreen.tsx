import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Image,
    Dimensions,
    StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, X, Search, Play, MoreVertical } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { Song, Album } from '../types';
import { usePlayerStore } from '../store/playerStore';

const { width } = Dimensions.get('window');
const RECENT_SEARCHES_KEY = 'recent_searches';

type FilterTab = 'Songs' | 'Artists' | 'Albums' | 'Folders';

const SearchScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const { setQueue, currentSong } = usePlayerStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [songs, setSongs] = useState<Song[]>([]);
    const [albums, setAlbums] = useState<Album[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [activeTab, setActiveTab] = useState<FilterTab>('Songs');
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    const tabs: FilterTab[] = ['Songs', 'Artists', 'Albums', 'Folders'];

    // Load recent searches on mount
    useEffect(() => {
        loadRecentSearches();
    }, []);

    const loadRecentSearches = async () => {
        try {
            const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
            if (stored) {
                setRecentSearches(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading recent searches:', error);
        }
    };

    const saveRecentSearch = async (query: string) => {
        try {
            const trimmedQuery = query.trim();
            if (!trimmedQuery) return;

            const updated = [trimmedQuery, ...recentSearches.filter(s => s !== trimmedQuery)].slice(0, 10);
            setRecentSearches(updated);
            await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
        } catch (error) {
            console.error('Error saving recent search:', error);
        }
    };

    const clearRecentSearches = async () => {
        try {
            setRecentSearches([]);
            await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
        } catch (error) {
            console.error('Error clearing recent searches:', error);
        }
    };

    const removeRecentSearch = async (query: string) => {
        try {
            const updated = recentSearches.filter(s => s !== query);
            setRecentSearches(updated);
            await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
        } catch (error) {
            console.error('Error removing recent search:', error);
        }
    };

    const performSearch = useCallback(async (query: string) => {
        if (!query.trim()) {
            setSongs([]);
            setAlbums([]);
            setHasSearched(false);
            return;
        }

        setLoading(true);
        setHasSearched(true);

        try {
            // Search based on active tab
            if (activeTab === 'Songs' || activeTab === 'Artists') {
                const result = await api.searchSongs(query, 1, 30);
                if (result.data?.results) {
                    setSongs(result.data.results);
                } else {
                    setSongs([]);
                }
            }

            if (activeTab === 'Albums') {
                const result = await api.searchAlbums(query);
                if (result.data?.results) {
                    setAlbums(result.data.results);
                } else {
                    setAlbums([]);
                }
            }

            // Save to recent searches
            saveRecentSearch(query);
        } catch (error) {
            console.error('Search error:', error);
            setSongs([]);
            setAlbums([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    const handleSearchSubmit = () => {
        performSearch(searchQuery);
    };

    const handleRecentSearchPress = (query: string) => {
        setSearchQuery(query);
        performSearch(query);
    };

    const handleClearSearch = () => {
        setSearchQuery('');
        setSongs([]);
        setAlbums([]);
        setHasSearched(false);
    };

    const handleSongPress = (song: Song, index: number) => {
        setQueue(songs, index);
        navigation.navigate('Player');
    };

    const handleTabChange = (tab: FilterTab) => {
        setActiveTab(tab);
        if (searchQuery.trim()) {
            performSearch(searchQuery);
        }
    };

    const getImageUrl = (item: Song | Album, size: '150x150' | '500x500' = '150x150') => {
        const image = item.image?.find((img) => img.quality === size);
        return image?.url || item.image?.[0]?.url;
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const renderSongItem = ({ item, index }: { item: Song; index: number }) => (
        <TouchableOpacity
            style={styles.songItem}
            onPress={() => handleSongPress(item, index)}
            activeOpacity={0.7}
        >
            <View style={styles.songImageContainer}>
                <Image
                    source={{ uri: getImageUrl(item) }}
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
            <TouchableOpacity style={styles.playButton}>
                <Play size={20} color="#FF8A00" fill="#FF8A00" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuButton}>
                <MoreVertical size={20} color="#6b7280" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderAlbumItem = ({ item }: { item: Album }) => (
        <TouchableOpacity style={styles.songItem} activeOpacity={0.7}>
            <View style={styles.songImageContainer}>
                <Image
                    source={{ uri: getImageUrl(item) }}
                    style={styles.songImage}
                />
            </View>
            <View style={styles.songInfo}>
                <Text style={styles.songName} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={styles.artistName} numberOfLines={1}>
                    {item.artists?.primary?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                </Text>
            </View>
            <TouchableOpacity style={styles.menuButton}>
                <MoreVertical size={20} color="#6b7280" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderRecentSearchItem = ({ item }: { item: string }) => (
        <TouchableOpacity
            style={styles.recentItem}
            onPress={() => handleRecentSearchPress(item)}
            activeOpacity={0.7}
        >
            <Text style={styles.recentText}>{item}</Text>
            <TouchableOpacity
                onPress={() => removeRecentSearch(item)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <X size={18} color="#6b7280" />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderNotFound = () => (
        <View style={styles.notFoundContainer}>
            <Text style={styles.notFoundTitle}>Not Found</Text>
            <Text style={styles.notFoundText}>
                Sorry, the keyword you entered cannot be found, please check again or search with another keyword.
            </Text>
        </View>
    );

    const renderContent = () => {
        // Show recent searches if no search performed
        if (!hasSearched && !searchQuery) {
            return (
                <View style={styles.recentContainer}>
                    <View style={styles.recentHeader}>
                        <Text style={styles.recentTitle}>Recent Searches</Text>
                        {recentSearches.length > 0 && (
                            <TouchableOpacity onPress={clearRecentSearches}>
                                <Text style={styles.clearAllText}>Clear All</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <FlatList
                        data={recentSearches}
                        keyExtractor={(item, index) => `${item}-${index}`}
                        renderItem={renderRecentSearchItem}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.recentList}
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No recent searches</Text>
                        }
                    />
                </View>
            );
        }

        // Show loading
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF8A00" />
                </View>
            );
        }

        // Check if we have results
        const hasResults = activeTab === 'Albums' ? albums.length > 0 : songs.length > 0;

        // Show not found if no results
        if (hasSearched && !hasResults) {
            return renderNotFound();
        }

        // Show results
        if (activeTab === 'Albums') {
            return (
                <FlatList
                    data={albums}
                    keyExtractor={(item) => item.id}
                    renderItem={renderAlbumItem}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                />
            );
        }

        return (
            <FlatList
                data={songs}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                renderItem={renderSongItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#121212" />

            {/* Search Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>

                <View style={styles.searchInputContainer}>
                    <Search size={20} color="#6b7280" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search songs, artists, albums..."
                        placeholderTextColor="#6b7280"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearchSubmit}
                        returnKeyType="search"
                        autoFocus
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
                            <X size={20} color="#FF8A00" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Filter Tabs - Only show when searched */}
            {hasSearched && (
                <View style={styles.tabsContainer}>
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tabButton,
                                activeTab === tab && styles.activeTabButton,
                            ]}
                            onPress={() => handleTabChange(tab)}
                        >
                            <Text
                                style={[
                                    styles.tabText,
                                    activeTab === tab && styles.activeTabText,
                                ]}
                            >
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Content */}
            {renderContent()}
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
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 16,
        gap: 12,
    },
    backButton: {
        padding: 4,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#fff',
        paddingVertical: 0,
    },
    clearButton: {
        padding: 4,
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 8,
        marginBottom: 16,
    },
    tabButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FF8A00',
        backgroundColor: 'transparent',
    },
    activeTabButton: {
        backgroundColor: '#FF8A00',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FF8A00',
    },
    activeTabText: {
        color: '#fff',
    },
    recentContainer: {
        flex: 1,
        paddingHorizontal: 20,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    recentTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    clearAllText: {
        fontSize: 14,
        color: '#FF8A00',
        fontWeight: '600',
    },
    recentList: {
        paddingBottom: 20,
    },
    recentItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    recentText: {
        fontSize: 16,
        color: '#fff',
    },
    emptyText: {
        fontSize: 14,
        color: '#6b7280',
        textAlign: 'center',
        marginTop: 40,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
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
    menuButton: {
        padding: 4,
    },
    notFoundContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    notFoundImage: {
        width: 200,
        height: 200,
        marginBottom: 24,
    },
    notFoundTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    notFoundText: {
        fontSize: 14,
        color: '#9ca3af',
        textAlign: 'center',
        lineHeight: 22,
    },
});

export default SearchScreen;
