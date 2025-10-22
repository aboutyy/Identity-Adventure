import { useState, useEffect, useCallback, useRef } from 'react';

const SOUNDS = {
  choice: 'https://cdn.pixabay.com/audio/2021/08/04/audio_bb630cc099.mp3', // UI click
  sceneChange: 'https://cdn.pixabay.com/audio/2022/03/15/audio_28265b2161.mp3', // Page turn
  itemPickup: 'https://cdn.pixabay.com/audio/2022/11/17/audio_731be432da.mp3', // Collect item
};

const MUTE_KEY = 'geminiAdventureMuted';

// Preload audio elements to avoid delay on first play
const audioCache: { [key: string]: HTMLAudioElement } = {};
if (typeof window !== 'undefined') {
    Object.entries(SOUNDS).forEach(([key, src]) => {
        const audio = new Audio(src);
        audio.preload = 'auto';
        audioCache[key] = audio;
    });
}


export const useSoundManager = () => {
    const [isMuted, setIsMuted] = useState(() => {
        if (typeof window === 'undefined') return false;
        const savedMuteState = localStorage.getItem(MUTE_KEY);
        return savedMuteState ? JSON.parse(savedMuteState) : false;
    });

    useEffect(() => {
        localStorage.setItem(MUTE_KEY, JSON.stringify(isMuted));
        Object.values(audioCache).forEach(audio => {
            audio.muted = isMuted;
        });
    }, [isMuted]);

    const playSound = useCallback((soundKey: keyof typeof SOUNDS) => {
        if (!isMuted) {
            const audio = audioCache[soundKey];
            if (audio) {
                audio.currentTime = 0; // Rewind to start
                audio.play().catch(error => console.error(`Error playing sound ${soundKey}:`, error));
            }
        }
    }, [isMuted]);

    const toggleMute = () => {
        setIsMuted(prev => !prev);
    };

    return {
        isMuted,
        toggleMute,
        playChoiceSound: () => playSound('choice'),
        playSceneChangeSound: () => playSound('sceneChange'),
        playItemPickupSound: () => playSound('itemPickup'),
    };
};

// Helper hook to get the previous value of a prop or state
// FIX: Removed trailing comma from generic type parameter list to fix parsing error.
export const usePrevious = <T>(value: T): T | undefined => {
    const ref = useRef<T>();
    useEffect(() => {
        ref.current = value;
    });
    return ref.current;
};
