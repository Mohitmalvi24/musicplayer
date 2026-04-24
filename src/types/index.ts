// Types for the Music App

export interface Song {
    id: string;
    name: string;
    duration: number;
    language: string;
    year: string;
    album: {
        id: string;
        name: string;
        url: string;
    };
    artists: {
        primary: Artist[];
        featured: Artist[];
        all: Artist[];
    };
    image: ImageQuality[];
    downloadUrl: DownloadQuality[];
    playCount: string;
    label: string;
    hasLyrics: boolean;
}

export interface Artist {
    id: string;
    name: string;
    role?: string;
    image?: ImageQuality[];
    type?: string;
    url?: string;
}

export interface ImageQuality {
    quality: string;
    url: string;
}

export interface DownloadQuality {
    quality: string;
    url: string;
}

export interface Album {
    id: string;
    name: string;
    year: string;
    type: string;
    playCount: string;
    language: string;
    explicitContent: boolean;
    artists: {
        primary: Artist[];
        featured: Artist[];
        all: Artist[];
    };
    image: ImageQuality[];
    songs?: Song[];
}

export interface SearchResult {
    status: string;
    data: {
        total: number;
        start: number;
        results: Song[];
    };
}

export interface PlayerState {
    currentSong: Song | null;
    isPlaying: boolean;
    queue: Song[];
    currentIndex: number;
    progress: number;
    duration: number;
    repeatMode: 'off' | 'one' | 'all';
    shuffle: boolean;
}
