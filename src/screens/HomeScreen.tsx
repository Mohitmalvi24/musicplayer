/** @format */

import React, { useState, useEffect, useCallback } from "react";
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
  ScrollView,
  RefreshControl,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { api } from "../services/api";
import { Song, Artist } from "../types";
import { usePlayerStore } from "../store/playerStore";
import {
  Search,
  MoreVertical,
  Play,
  Music2,
  ChevronRight,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import ArtistListItem from "../components/ArtistListItem";

const { width } = Dimensions.get("window");

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [searchQuery, setSearchQuery] = useState("");
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [activeTab, setActiveTab] = useState("Suggested");
  const [sortVisible, setSortVisible] = useState(false);
  const [sortBy, setSortBy] = useState("Ascending");
  const [refreshing, setRefreshing] = useState(false);

  const { setQueue, currentSong } = usePlayerStore();

  const tabs = ["Suggested", "Songs", "Artists", "Albums", "Folder"];

  const sortOptions = [
    "Ascending",
    "Descending",
    "Artist",
    "Album",
    "Year",
    "Date Added",
    "Date Modified",
    "Composer",
  ];

  // Load initial trending songs
  useEffect(() => {
    loadTrendingSongs();
  }, []);

  const loadTrendingSongs = async () => {
    // Try to load from cache first
    try {
      const cached = await AsyncStorage.getItem("trending_songs");
      if (cached) {
        setSongs(JSON.parse(cached));
        setLoading(false);
        setInitialLoad(false);
      } else {
        setLoading(true);
      }
    } catch (e) {
      // ignore cache error
      setLoading(true);
    }

    try {
      const result = await api.getTrending();
      if (result.data?.results) {
        setSongs(result.data.results);
        AsyncStorage.setItem(
          "trending_songs",
          JSON.stringify(result.data.results),
        );
      }
    } catch (error) {
      console.error("Error loading trending:", error);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTrendingSongs();
    setRefreshing(false);
  };

  const searchSongs = async (query: string, pageNum: number = 1) => {
    if (!query.trim()) {
      loadTrendingSongs();
      return;
    }

    setLoading(true);
    try {
      const result = await api.searchSongs(query, pageNum);
      if (result.data?.results) {
        if (pageNum === 1) {
          setSongs(result.data.results);
        } else {
          setSongs((prev) => [...prev, ...result.data.results]);
        }
        setHasMore(result.data.results.length >= 20);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(() => {
    setPage(1);
    searchSongs(searchQuery, 1);
  }, [searchQuery]);

  const loadMore = () => {
    if (!loading && hasMore && searchQuery.trim() && activeTab === "Songs") {
      const nextPage = page + 1;
      setPage(nextPage);
      searchSongs(searchQuery, nextPage);
    }
  };

  const handleSongPress = (song: Song, index: number) => {
    setQueue(songs, index);
    navigation.navigate("Player");
  };

  const getImageUrl = (
    song: Song | Artist,
    size: "150x150" | "500x500" = "150x150",
  ) => {
    const image = song.image?.find((img) => img.quality === size);
    return image?.url || song.image?.[0]?.url;
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSort = (option: string) => {
    setSortBy(option);
    setSortVisible(false);

    let sortedSongs = [...songs];
    switch (option) {
      case "Ascending":
        sortedSongs.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "Descending":
        sortedSongs.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "Artist":
        sortedSongs.sort((a, b) =>
          (a.artists.primary[0]?.name || "").localeCompare(
            b.artists.primary[0]?.name || "",
          ),
        );
        break;
      case "Album":
        sortedSongs.sort((a, b) =>
          (a.album?.name || "").localeCompare(b.album?.name || ""),
        );
        break;
      case "Year":
        sortedSongs.sort((a, b) => (b.year || "").localeCompare(a.year || ""));
        break;
      default:
        break;
    }
    setSongs(sortedSongs);
  };

  // Extract unique artists and albums
  const artists = React.useMemo(() => {
    const uniqueArtists = new Map<string, Artist>();
    songs.forEach((song) => {
      const primary = song.artists.primary[0];
      if (primary && !uniqueArtists.has(primary.id)) {
        uniqueArtists.set(primary.id, primary);
      }
    });
    return Array.from(uniqueArtists.values());
  }, [songs]);

  const albums = React.useMemo(() => {
    const uniqueAlbums = new Map<string, any>();
    songs.forEach((song) => {
      if (song.album && !uniqueAlbums.has(song.album.id)) {
        uniqueAlbums.set(song.album.id, {
          ...song.album,
          year: song.year,
          artistName: song.artists?.primary?.[0]?.name,
          songCount: 1,
          image: song.image, // Use song image as album art
        });
      } else if (song.album) {
        const existing = uniqueAlbums.get(song.album.id);
        existing.songCount += 1;
      }
    });
    return Array.from(uniqueAlbums.values());
  }, [songs]);

  const handleArtistPress = useCallback(
    (artist: Artist) => {
      navigation.navigate("ArtistDetails", { artist });
    },
    [navigation],
  );

  const handleAlbumPress = useCallback(
    (album: any) => {
      navigation.navigate("AlbumDetails", { album });
    },
    [navigation],
  );

  const renderSongItem = ({ item, index }: { item: Song; index: number }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => handleSongPress(item, index)}
      activeOpacity={0.7}>
      <View style={styles.songImageContainer}>
        <Image source={{ uri: getImageUrl(item) }} style={styles.songImage} />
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
          {item.artists?.primary?.map((a) => a.name).join(", ") ||
            "Unknown Artist"}
          <Text style={styles.durationText}>
            {" "}
            | {formatDuration(item.duration)} mins
          </Text>
        </Text>
      </View>
      <TouchableOpacity style={styles.itemAction}>
        <Play size={20} color="#FF8A00" fill="#FF8A00" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.itemMenu}>
        <MoreVertical size={20} color="#9ca3af" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderArtistItem = ({ item }: { item: Artist }) => (
    <ArtistListItem
      item={item}
      getImageUrl={getImageUrl}
      onPress={handleArtistPress}
    />
  );

  const renderAlbumItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.albumGridCard}
      activeOpacity={0.7}
      onPress={() => handleAlbumPress(item)}>
      <Image
        source={{ uri: getImageUrl(item, "500x500") }}
        style={styles.gridImage}
      />
      <Text style={styles.gridTitle} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.gridSubtitle} numberOfLines={1}>
        {item.artistName} {item.year ? `| ${item.year}` : ""}
      </Text>
      <Text style={styles.gridSubtitle}>{item.songCount} Songs</Text>
    </TouchableOpacity>
  );

  const renderSuggested = () => {
    const topArtists = songs
      .slice(0, 5)
      .map((s) => s.artists.primary[0])
      .filter((v, i, a) => a.findIndex((t) => t?.id === v?.id) === i);

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.suggestedContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF8A00" />
        }
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recently Played</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {loading && songs.length === 0 ?
          <ActivityIndicator color="#FF8A00" style={{ marginBottom: 20 }} />
          : <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}>
            {songs.slice(0, 6).map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={styles.suggestedCard}
                onPress={() => handleSongPress(item, index)}>
                <Image
                  source={{ uri: getImageUrl(item, "500x500") }}
                  style={styles.suggestedImage}
                />
                <Text style={styles.suggestedTitle} numberOfLines={2}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        }

        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <Text style={styles.sectionTitle}>Artists</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {loading && topArtists.length === 0 ?
          <ActivityIndicator color="#FF8A00" style={{ marginBottom: 20 }} />
          : <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}>
            {topArtists.map(
              (artist) =>
                artist && (
                  <TouchableOpacity
                    key={artist.id}
                    style={styles.artistCard}
                    onPress={() => handleArtistPress(artist)}>
                    <Image
                      source={{ uri: getImageUrl(artist) }}
                      style={styles.artistImage}
                    />
                    <Text style={styles.artistCardName} numberOfLines={1}>
                      {artist.name}
                    </Text>
                  </TouchableOpacity>
                ),
            )}
          </ScrollView>
        }

        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <Text style={styles.sectionTitle}>Most Played</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {loading && songs.length === 0 ?
          <ActivityIndicator color="#FF8A00" style={{ marginBottom: 20 }} />
          : <View style={styles.gridContainer}>
            {songs.slice(6, 12).map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={styles.gridCard}
                onPress={() => handleSongPress(item, index + 6)}>
                <Image
                  source={{ uri: getImageUrl(item, "500x500") }}
                  style={styles.gridImage}
                />
              </TouchableOpacity>
            ))}
          </View>
        }
      </ScrollView>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={['rgba(255, 138, 0, 0.15)', 'transparent']}
        style={styles.headerGradient}
      >
        <View style={styles.topBar}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Music2 size={20} color="#fff" />
            </View>
            <Text style={styles.logoText}>Mume</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("Search")}
            style={styles.searchButton}>
            <Search size={20} color="#fff" />
            <Text style={styles.searchText}>Search songs...</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabItem,
                activeTab === tab && styles.activeTabItem
              ]}>
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </LinearGradient>

      {activeTab === "Songs" && (
        <View style={styles.sortBar}>
          <Text style={styles.songCount}>{songs.length} songs</Text>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortVisible(true)}>
            <Text style={styles.sortText}>{sortBy}</Text>
            <ChevronRight
              size={16}
              color="#FF8A00"
              style={{ transform: [{ rotate: "90deg" }] }}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        {renderHeader()}

        {activeTab === "Songs" ?
          <View style={{ flex: 1 }}>
            <FlatList
              data={songs}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderSongItem}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              refreshing={refreshing}
              onRefresh={onRefresh}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              ListFooterComponent={
                loading ?
                  <ActivityIndicator color="#FF8A00" style={{ margin: 20 }} />
                  : null
              }
              removeClippedSubviews={true}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={10}
            />

            {sortVisible && (
              <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setSortVisible(false)}>
                <View style={styles.sortMenu}>
                  {sortOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={styles.sortOption}
                      onPress={() => handleSort(option)}>
                      <Text
                        style={[
                          styles.sortOptionText,
                          sortBy === option && styles.activeSortText,
                        ]}>
                        {option}
                      </Text>
                      <View
                        style={[
                          styles.radioButton,
                          sortBy === option && styles.activeRadioButton,
                        ]}>
                        {sortBy === option && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            )}
          </View>
          : activeTab === "Artists" ?
            <View style={{ flex: 1 }}>
              <View style={styles.sortBar}>
                <Text style={styles.songCount}>{artists.length} artists</Text>
                <TouchableOpacity style={styles.sortButton}>
                  <Text style={styles.sortText}>Date Added</Text>
                  <ChevronRight
                    size={16}
                    color="#FF8A00"
                    style={{ transform: [{ rotate: "90deg" }] }}
                  />
                </TouchableOpacity>
              </View>
              <FlatList
                data={artists}
                key="artists-list"
                keyExtractor={(item) => item.id}
                renderItem={renderArtistItem}
                refreshing={refreshing}
                onRefresh={onRefresh}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                removeClippedSubviews={true}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={10}
              />
            </View>
            : activeTab === "Albums" ?
              <View style={{ flex: 1 }}>
                <View style={styles.sortBar}>
                  <Text style={styles.songCount}>{albums.length} albums</Text>
                  <TouchableOpacity style={styles.sortButton}>
                    <Text style={styles.sortText}>Date Modified</Text>
                    <ChevronRight
                      size={16}
                      color="#FF8A00"
                      style={{ transform: [{ rotate: "90deg" }] }}
                    />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={albums}
                  key="albums-grid"
                  keyExtractor={(item) => item.id}
                  renderItem={renderAlbumItem}
                  numColumns={2}
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  columnWrapperStyle={{
                    justifyContent: "space-between",
                    paddingHorizontal: 20,
                  }}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={[
                    styles.listContent,
                    { paddingHorizontal: 0 },
                  ]}
                />
              </View>
              : activeTab === "Suggested" ?
                renderSuggested()
                : activeTab === "Folder" ?
                  <View style={styles.placeholderContainer}>
                    <View style={styles.placeholderIconContainer}>
                      <Music2 size={64} color="rgba(255, 138, 0, 0.2)" />
                    </View>
                    <Text style={styles.placeholderTitle}>Local Folders</Text>
                    <Text style={styles.placeholderSubtitle}>Scan your device to find local music files. This feature is coming soon.</Text>
                  </View>
                  : <View style={styles.placeholderContainer}>
                    <Text style={styles.placeholderText}>{activeTab} coming soon</Text>
                  </View>
        }
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  headerContainer: {

  },
  headerGradient: {
    paddingTop: 45,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#FF8A00",
    justifyContent: "center",
    alignItems: "center",
  },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.5,
  },
  searchButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginLeft: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  searchText: {
    color: '#9ca3af',
    fontSize: 14,
  },
  tabsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  tabItem: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  activeTabItem: {
    backgroundColor: "#FF8A00",
  },
  tabText: {
    fontSize: 15,
    color: "#9ca3af",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#fff",
  },
  sortBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 10,
  },
  songCount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#9ca3af",
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: 'rgba(255, 138, 0, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sortText: {
    fontSize: 13,
    color: "#FF8A00",
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 180,
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  songImageContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    overflow: "hidden",
  },
  songImage: {
    width: "100%",
    height: "100%",
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  songInfo: {
    flex: 1,
    marginLeft: 16,
  },
  songName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  artistName: {
    fontSize: 13,
    color: "#9ca3af",
  },
  durationText: {
    fontSize: 12,
    color: "#6b7280",
  },
  itemAction: {
    padding: 8,
    marginRight: 8,
  },
  itemMenu: {
    padding: 4,
  },
  suggestedContent: {
    paddingHorizontal: 20,
    paddingBottom: 180,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  seeAll: {
    fontSize: 14,
    color: "#FF8A00",
    fontWeight: "600",
  },
  horizontalScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  suggestedCard: {
    width: 140,
    marginRight: 16,
  },
  suggestedImage: {
    width: 140,
    height: 140,
    borderRadius: 20,
    marginBottom: 8,
  },
  suggestedTitle: {
    fontSize: 14,
    color: "#fff",
    fontWeight: "600",
  },
  artistCard: {
    width: 90,
    marginRight: 20,
    alignItems: "center",
  },
  artistImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  artistCardName: {
    fontSize: 13,
    color: "#fff",
    textAlign: "center",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridCard: {
    width: (width - 64) / 3,
  },
  gridImage: {
    width: "100%",
    aspectRatio: 1, // Ensure square
    borderRadius: 12,
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    marginTop: 60,
  },
  placeholderIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  placeholderTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  placeholderSubtitle: {
    color: "#9ca3af",
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  placeholderText: {
    color: "#6b7280",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  sortMenu: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 8,
    width: "80%",
    maxWidth: 300,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  sortOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  sortOptionText: {
    color: "#9ca3af",
    fontSize: 16,
    fontWeight: "500",
  },
  activeSortText: {
    color: "#fff",
    fontWeight: "600",
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#9ca3af",
    alignItems: "center",
    justifyContent: "center",
  },
  activeRadioButton: {
    borderColor: "#FF8A00",
  },
  albumGridCard: {
    width: "48%",
    marginBottom: 20,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF8A00",
  },
  // New styles for Albums grid
  gridTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  gridSubtitle: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
});

export default HomeScreen;
