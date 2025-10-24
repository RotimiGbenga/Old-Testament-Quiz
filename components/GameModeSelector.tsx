
import React, { useState } from 'react';
import { QuizCategory, QuizDifficulty } from '../types';

interface GameModeSelectorProps {
  onSelectMode: (category: QuizCategory, difficulty: QuizDifficulty, mode: 'classic' | 'timed') => void;
}

const categories: { id: QuizCategory; name: string; description: string }[] = [
  { id: 'Mixed', name: 'Mixed Questions', description: 'A random assortment of all categories.' },
  { id: 'Kings', name: 'Kings', description: 'Focus on the rulers of Israel and Judah.' },
  { id: 'Prophets', name: 'Prophets', description: 'Focus on the messengers of God.' },
  { id: 'Events', name: 'Events', description: 'Focus on specific biblical interactions.' },
];

const difficulties: { id: QuizDifficulty; name: string }[] = [
    { id: 'Easy', name: 'Easy'},
    { id: 'Medium', name: 'Medium'},
    { id: 'Hard', name: 'Hard'},
];

const GameModeSelector: React.FC<GameModeSelectorProps> = ({ onSelectMode }) => {
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('Mixed');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty>('Medium');


  return (
    <div className="bg-stone-800/50 backdrop-blur-sm border border-gold/20 p-8 rounded-xl shadow-2xl w-full text-center animate-fade-in">
      <h2 className="text-2xl md:text-3xl font-serif text-gold-light mb-4">Choose a Category</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`p-3 rounded-lg transition-all duration-200 ${
              selectedCategory === cat.id ? 'bg-gold text-stone-850 ring-2 ring-gold-light' : 'bg-stone-700 hover:bg-stone-600 text-parchment'
            }`}
          >
            <h4 className="font-bold text-base">{cat.name}</h4>
            <p className="text-xs font-normal opacity-80 mt-1 hidden md:block">{cat.description}</p>
          </button>
        ))}
      </div>

      <h2 className="text-2xl md:text-3xl font-serif text-gold-light mb-4">Select Difficulty</h2>
       <div className="flex justify-center gap-4 mb-8">
        {difficulties.map((diff) => (
            <button
                key={diff.id}
                onClick={() => setSelectedDifficulty(diff.id)}
                className={`flex-1 px-4 py-2 rounded-lg transition-all duration-200 text-lg font-semibold max-w-xs ${
                    selectedDifficulty === diff.id ? 'bg-gold text-stone-850 ring-2 ring-gold-light' : 'bg-stone-700 hover:bg-stone-600 text-parchment'
                }`}
            >
                {diff.name}
            </button>
        ))}
       </div>

      <h2 className="text-2xl md:text-3xl font-serif text-gold-light mb-4">Choose Your Challenge</h2>
      <div className="flex flex-col md:flex-row gap-4 justify-center">
        <button
          onClick={() => onSelectMode(selectedCategory, selectedDifficulty, 'classic')}
          className="flex-1 px-6 py-4 bg-stone-700 hover:bg-stone-600 text-parchment font-bold rounded-lg transition-colors text-lg transform hover:scale-105"
        >
          <h3 className="text-xl">Classic Mode</h3>
          <p className="text-sm font-normal text-stone-300 mt-1">Take your time and answer freely.</p>
        </button>
        <button
          onClick={() => onSelectMode(selectedCategory, selectedDifficulty, 'timed')}
          className="flex-1 px-6 py-4 bg-gold hover:bg-gold-light text-stone-850 font-bold rounded-lg transition-colors text-lg transform hover:scale-105"
        >
           <h3 className="text-xl">Timed Mode</h3>
           <p className="text-sm font-normal text-stone-850/80 mt-1">Answer all questions in 60 seconds!</p>
        </button>
      </div>
    </div>
  );
};

export default GameModeSelector;
