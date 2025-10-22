import React, { useState, useEffect, useCallback } from 'react';
import { getNextScene, generateImage } from './services/geminiService';
import type { GameState } from './types';
import { AdventureView } from './components/AdventureView';
import { Sidebar } from './components/Sidebar';
import { ChatBot } from './components/ChatBot';
import { FullPageLoader } from './components/Loader';
import { useSoundManager, usePrevious } from './hooks/useSoundManager';

const SAVE_GAME_KEY = 'geminiAdventureSave';

const MuteIcon: React.FC<{ isMuted: boolean }> = ({ isMuted }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        {isMuted ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        )}
    </svg>
);


const App: React.FC = () => {
    const [gameState, setGameState] = useState<GameState>({
        currentScene: null,
        inventory: [],
        quest: '',
        storyHistory: [],
    });
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { isMuted, toggleMute, playChoiceSound, playSceneChangeSound, playItemPickupSound } = useSoundManager();
    const prevInventory = usePrevious(gameState.inventory);

    useEffect(() => {
        if (prevInventory && gameState.inventory.length > prevInventory.length) {
            playItemPickupSound();
        }
    }, [gameState.inventory, prevInventory, playItemPickupSound]);

    const processTurn = useCallback(async (choice: string) => {
        setIsLoading(true);
        setError(null);
        
        const stateForRequest = choice === '' ? {
            currentScene: null,
            inventory: [],
            quest: '',
            storyHistory: [],
        } : gameState;

        try {
            const nextGameState = await getNextScene(stateForRequest, choice);
            
            let newImageUrl = null;
            if (nextGameState.currentScene?.imagePrompt) {
                newImageUrl = await generateImage(nextGameState.currentScene.imagePrompt);
            }
            
            const saveData = { gameState: nextGameState, imageUrl: newImageUrl };
            localStorage.setItem(SAVE_GAME_KEY, JSON.stringify(saveData));

            setGameState(nextGameState);
            setImageUrl(newImageUrl);
            playSceneChangeSound();

        } catch (err) {
            console.error("Failed to process turn:", err);
            setError("命运的迷雾变得模糊... 在生成故事的下一部分时发生了错误。请尝试一个不同的选择，或者刷新页面重新开始。");
        } finally {
            setIsLoading(false);
        }
    }, [gameState, playSceneChangeSound]);

    const handleChoice = (choice: string) => {
        playChoiceSound();
        processTurn(choice);
    };

    const handleNewGame = () => {
        if (window.confirm("你确定要开始新的冒险吗？所有当前进度都将丢失。")) {
            setIsLoading(true);
            setGameState({
                currentScene: null,
                inventory: [],
                quest: '',
                storyHistory: [],
            });
            setImageUrl(null);
            setError(null);
            localStorage.removeItem(SAVE_GAME_KEY);
            processTurn('');
        }
    };

    useEffect(() => {
        const savedDataJSON = localStorage.getItem(SAVE_GAME_KEY);
        if (savedDataJSON) {
            try {
                const savedData = JSON.parse(savedDataJSON);
                setGameState(savedData.gameState);
                setImageUrl(savedData.imageUrl);
                setIsLoading(false);
            } catch (e) {
                console.error("Failed to parse saved data, starting new game.", e);
                localStorage.removeItem(SAVE_GAME_KEY);
                processTurn('');
            }
        } else {
            processTurn('');
        }
         // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (isLoading && !gameState.currentScene) {
        return <FullPageLoader message="你的冒险正在被构想中..." />;
    }

    return (
        <div className="flex flex-col md:flex-row h-screen bg-slate-900 text-slate-200">
            <main className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 h-full overflow-y-auto">
                <header className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                    <h1 className="text-3xl md:text-4xl font-bold text-amber-400 font-serif-display text-center md:text-left">
                        Gemini 冒险引擎
                    </h1>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleNewGame}
                            className="flex-shrink-0 px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg hover:bg-red-500/20 hover:border-red-400 transition-all duration-300 text-red-300 focus:outline-none focus:ring-2 focus:ring-red-400"
                        >
                            开始新游戏
                        </button>
                        <button
                            onClick={toggleMute}
                            className="p-2 bg-slate-700/50 border border-slate-600 rounded-lg hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
                            aria-label={isMuted ? "取消静音" : "静音"}
                        >
                            <MuteIcon isMuted={isMuted} />
                        </button>
                    </div>
                </header>
                <AdventureView
                    scene={gameState.currentScene}
                    imageUrl={imageUrl}
                    onChoice={handleChoice}
                    isLoading={isLoading}
                    error={error}
                />
            </main>
            <Sidebar
                inventory={gameState.inventory}
                quest={gameState.quest}
            />
            <ChatBot />
        </div>
    );
};

export default App;
