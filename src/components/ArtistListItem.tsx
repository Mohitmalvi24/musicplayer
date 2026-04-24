import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MoreVertical } from 'lucide-react-native';
import { Artist, Song } from '../types';

interface ArtistListItemProps {
    item: Artist;
    getImageUrl: (item: Artist | Song, size?: '150x150' | '500x500') => string | undefined;
    onPress: (artist: Artist) => void;
}

const ArtistListItem: React.FC<ArtistListItemProps> = React.memo(({ item, getImageUrl, onPress }) => {
    // Generate stable random stats
    const albumCount = React.useMemo(() => Math.floor(Math.random() * 5) + 1, [item.id]);
    const songCount = React.useMemo(() => Math.floor(Math.random() * 20) + 5, [item.id]);

    return (
        <TouchableOpacity
            style={styles.artistListItem}
            activeOpacity={0.7}
            onPress={() => onPress(item)}
        >
            <View style={styles.artistListImageContainer}>
                <Image
                    source={{ uri: getImageUrl(item) }}
                    style={styles.artistListImage}
                />
            </View>
            <View style={styles.artistListInfo}>
                <Text style={styles.artistListName} numberOfLines={1}>
                    {item.name}
                </Text>
                <Text style={styles.artistListStats}>
                    {albumCount} Album  |  {songCount} Songs
                </Text>
            </View>
            <TouchableOpacity style={styles.itemMenu}>
                <MoreVertical size={20} color="#9ca3af" />
            </TouchableOpacity>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    artistListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    artistListImageContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
    },
    artistListImage: {
        width: '100%',
        height: '100%',
    },
    artistListInfo: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'center',
    },
    artistListName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    artistListStats: {
        fontSize: 13,
        color: '#6b7280',
    },
    itemMenu: {
        padding: 4,
    },
});

export default ArtistListItem;
