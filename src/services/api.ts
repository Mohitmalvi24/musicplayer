// Saavn API Service
// Base URL: https://saavn.sumit.co/

const BASE_URL = 'https://saavn.sumit.co';

export const api = {
    // Search songs
    searchSongs: async (query: string, page: number = 1, limit: number = 20) => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/search/songs?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
            );
            return await response.json();
        } catch (error) {
            console.error('Search songs error:', error);
            throw error;
        }
    },

    // Get song by ID
    getSongById: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/api/songs/${id}`);
            return await response.json();
        } catch (error) {
            console.error('Get song error:', error);
            throw error;
        }
    },

    // Get song suggestions
    getSongSuggestions: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/api/songs/${id}/suggestions`);
            return await response.json();
        } catch (error) {
            console.error('Get suggestions error:', error);
            throw error;
        }
    },

    // Search albums
    searchAlbums: async (query: string) => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/search/albums?query=${encodeURIComponent(query)}`
            );
            return await response.json();
        } catch (error) {
            console.error('Search albums error:', error);
            throw error;
        }
    },

    // Get album details
    getAlbum: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/api/albums?id=${id}`);
            return await response.json();
        } catch (error) {
            console.error('Get album error:', error);
            throw error;
        }
    },

    // Get artist by ID
    getArtist: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/api/artists/${id}`);
            return await response.json();
        } catch (error) {
            console.error('Get artist error:', error);
            throw error;
        }
    },

    // Get artist songs
    getArtistSongs: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/api/artists/${id}/songs`);
            return await response.json();
        } catch (error) {
            console.error('Get artist songs error:', error);
            throw error;
        }
    },

    // Get trending/popular songs
    getTrending: async () => {
        try {
            // Using a popular search to get initial songs
            const response = await fetch(
                `${BASE_URL}/api/search/songs?query=trending&limit=30`
            );
            return await response.json();
        } catch (error) {
            console.error('Get trending error:', error);
            throw error;
        }
    },
};
