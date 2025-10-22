
export interface Scene {
  story: string;
  imagePrompt: string;
  choices: string[];
}

export interface GameState {
  currentScene: Scene | null;
  inventory: string[];
  quest: string;
  storyHistory: { role: 'user' | 'model'; parts: { text: string }[] }[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
