# Music Player Application

## Project Overview

This application is a feature-rich mobile music player developed using React Native and Expo. It allows users to stream music, manage playback queues, create playlists, and download tracks for offline listening. The app provides a seamless user experience with a modern interface, robust search functionality, and persistent state management.

## Key Features

- **Music Stream & Playback**: Full-featured audio player with play, pause, skip, shuffle, and repeat modes.
- **Search Functionality**: Advanced search capability for songs, albums, and artists with search history support.
- **Offline Support**: Users can download songs to their local device storage for offline playback.
- **Library Management**:
  - **Favorites**: Mark songs as favorites for quick access.
  - **Playlists**: Create and manage custom playlists.
  - **Queue System**: View and modify the current playback queue.
- **Artist & Album Details**: Dedicated screens for exploring artist discographies and album tracks.
- **Persistent State**: Playback state and user preferences are saved locally.

## Technical Architecture

The application is built on the following technology stack:

- **Framework**: React Native (0.81.5) with Expo SDK 54
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation 7 (Stack and Tab Navigators)
- **Audio Engine**: expo-audio
- **Storage**:
  - `expo-file-system`: For managing offline music downloads.
  - `@react-native-async-storage/async-storage`: For persisting user preferences and search history.
- **UI Components**:
  - `lucide-react-native`: For vector icons.
  - `expo-blur` & `expo-linear-gradient`: For visual styling.

## Project Structure

The project source code is organized in the `src` directory:

- **screens/**: Contains all the individual screen components (Home, Player, Search, Settings, etc.).
- **navigation/**: Configuration for the app's navigation structure (Tab and Stack navigators).
- **components/**: Reusable UI components used across different screens.
- **store/**: Global state management definitions using Zustand (Player state, Queue, etc.).
- **services/**: API integration modules for fetching music data.
- **types/**: TypeScript interface definitions for data models (Song, Album, Artist).

## Getting Started

Follow these instructions to run the application locally.

### Prerequisites

- Node.js installed on your machine.
- npm or yarn package manager.
- Expo Go app installed on your physical device or an Android/iOS emulator.

### Installation

1. Install the project dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Run the application:
   - **On Android**: Press `a` in the terminal or scan the QR code with Expo Go.
   - **On iOS**: Press `i` in the terminal or scan the QR code with the Camera app (requires Expo Go).

## Screen Details

- **Home Screen**: Displays trending music, recommendations, and quick access to playlists.
- **Player Screen**: The main interface for controlling music playback, viewing album art, and accessing player options (lyrics, download, favorite).
- **Search Screen**: Allows users to query the database for content. Includes filters for Songs, Artists, and Albums.
- **Library/Playlists**: Manages user-created collections and downloaded content.
- **Settings**: Options for app configuration and managing downloaded files.
