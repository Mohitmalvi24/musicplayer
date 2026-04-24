import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import TabNavigator from './TabNavigator';
import PlayerScreen from '../screens/PlayerScreen';
import QueueScreen from '../screens/QueueScreen';
import SearchScreen from '../screens/SearchScreen';
import ArtistDetailsScreen from '../screens/ArtistDetailsScreen';
import AlbumDetailsScreen from '../screens/AlbumDetailsScreen';
import MiniPlayer from '../components/MiniPlayer';
import MusicPlayerController from '../components/MusicPlayerController';
import { Artist, Album } from '../types';

export type RootStackParamList = {
    MainTabs: undefined;
    Player: undefined;
    Queue: undefined;
    Search: undefined;
    ArtistDetails: { artist: Artist };
    AlbumDetails: { album: Album };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Wrapper to conditionally show mini player
const MiniPlayerWrapper: React.FC<{ currentRouteName?: string }> = ({ currentRouteName }) => {
    // Hide on Player screen
    if (currentRouteName === 'Player') {
        return null;
    }

    // Adjust position based on whether tab bar is visible
    // MainTabs has the tab bar, other screens (Search, Queue, ArtistDetails) don't
    // ArtistDetails is a stack screen, so tab bar is hidden.
    const bottomOffset = currentRouteName === 'MainTabs' ? 90 : 12;

    return <MiniPlayer bottomOffset={bottomOffset} />;
};

const AppNavigator: React.FC = () => {
    const [currentRouteName, setCurrentRouteName] = useState<string | undefined>('MainTabs');

    return (
        <View style={styles.container}>
            {/* Music Player Controller - Handles playback globally, outside navigation context to prevent unmounting */}
            <MusicPlayerController />

            <NavigationContainer
                onStateChange={(state) => {
                    const route = state?.routes[state.index];
                    setCurrentRouteName(route?.name);
                }}
            >
                <View style={{ flex: 1 }}>
                    <Stack.Navigator
                        screenOptions={{
                            headerShown: false,
                        }}
                    >
                        <Stack.Screen name="MainTabs" component={TabNavigator} />
                        <Stack.Screen
                            name="Player"
                            component={PlayerScreen}
                        />
                        <Stack.Screen
                            name="Queue"
                            component={QueueScreen}
                        />
                        <Stack.Screen
                            name="Search"
                            component={SearchScreen}
                            options={{
                                animation: 'fade',
                            }}
                        />
                        <Stack.Screen
                            name="ArtistDetails"
                            component={ArtistDetailsScreen}
                            options={{
                                animation: 'fade',
                            }}
                        />
                        <Stack.Screen
                            name="AlbumDetails"
                            component={AlbumDetailsScreen}
                            options={{
                                animation: 'fade',
                            }}
                        />
                    </Stack.Navigator>

                    {/* Mini Player - Show on all screens except Player */}
                    <MiniPlayerWrapper currentRouteName={currentRouteName} />
                </View>
            </NavigationContainer>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
});

export default AppNavigator;
