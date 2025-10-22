import React from 'react';
import type { Scene } from '../types';
import { ChoiceButton } from './ChoiceButton';
import { ImageLoader, TextLoader } from './Loader';

interface AdventureViewProps {
  scene: Scene | null;
  imageUrl: string | null;
  onChoice: (choice: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const AdventureView: React.FC<AdventureViewProps> = ({ scene, imageUrl, onChoice, isLoading, error }) => {
  return (
    <div className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-800/50 rounded-lg shadow-2xl h-full">
      <div className="flex-grow animate-fade-in">
        <div className="aspect-video w-full bg-slate-900 rounded-lg overflow-hidden shadow-lg mb-6 relative">
          {isLoading && !imageUrl && <ImageLoader />}
          {imageUrl && <img src={imageUrl} alt={scene?.imagePrompt || '冒险场景'} className="w-full h-full object-cover" />}
        </div>

        {isLoading && !scene && <TextLoader />}
        
        {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>}

        {scene && (
          <>
            <div className="prose prose-lg prose-invert max-w-none mb-8 font-serif-display text-slate-300 leading-relaxed">
              <p>{scene.story}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scene.choices.map((choice, index) => (
                <ChoiceButton key={index} onClick={() => onChoice(choice)} disabled={isLoading}>
                  {choice}
                </ChoiceButton>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};