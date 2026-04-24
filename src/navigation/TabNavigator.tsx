import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Heart, ListMusic, Settings } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { HomeScreen, FavoritesScreen, PlaylistsScreen, SettingsScreen } from '../screens';

const Tab = createBottomTabNavigator();

const TabNavigator: React.FC = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarBackground: () => (
                    <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
                ),
                tabBarShowLabel: true,
                tabBarActiveTintColor: '#FF8A00',
                tabBarInactiveTintColor: '#9ca3af',
                tabBarLabelStyle: styles.tabLabel,
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={styles.iconContainer}>
                            {focused && <View style={styles.activeGlow} />}
                            <Home size={22} color={color} fill={focused ? color : 'none'} />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{
                    tabBarLabel: 'Favorites',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={styles.iconContainer}>
                            {focused && <View style={styles.activeGlow} />}
                            <Heart size={22} color={color} fill={focused ? color : 'none'} />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Playlists"
                component={PlaylistsScreen}
                options={{
                    tabBarLabel: 'Playlists',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={styles.iconContainer}>
                            {focused && <View style={styles.activeGlow} />}
                            <ListMusic size={22} color={color} />
                        </View>
                    ),
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarLabel: 'Settings',
                    tabBarIcon: ({ color, focused }) => (
                        <View style={styles.iconContainer}>
                            {focused && <View style={styles.activeGlow} />}
                            <Settings size={22} color={color} />
                        </View>
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: 'transparent',
        borderTopWidth: 0,
        height: Platform.OS === 'ios' ? 90 : 70,
        paddingBottom: Platform.OS === 'ios' ? 30 : 12,
        paddingTop: 12,
        elevation: 0,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 4,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 32,
    },
    activeGlow: {
        position: 'absolute',
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 138, 0, 0.15)',
    },
});

export default TabNavigator;
