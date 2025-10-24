
import React from 'react';

interface ScoreScreenProps {
  score: number;
  totalQuestions: number;
  onPlayAgain: () => void;
  timeUp?: boolean;
}

const ScoreScreen: React.FC<ScoreScreenProps> = ({ score, totalQuestions, onPlayAgain, timeUp }) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const getFeedback = () => {
    if (percentage === 100) return "Perfect Score! Truly a scholar!";
    if (percentage >= 80) return "Excellent work! You know your history.";
    if (percentage >= 50) return "Good job! A solid foundation of knowledge.";
    return "Keep studying! The scriptures have much to teach.";
  };

  return (
    <div className="bg-stone-800/50 backdrop-blur-sm border border-gold/20 p-8 rounded-xl shadow-2xl w-full text-center animate-fade-in">
      {timeUp && <p className="text-xl font-serif text-red-400 mb-4 animate-fade-in">Time's Up!</p>}
      <h2 className="text-2xl font-serif text-parchment mb-2">Quiz Complete!</h2>
      <p className="text-lg text-gold-light mb-4">Your final score is</p>
      <p className="text-6xl font-bold font-serif text-white mb-2">
        {score} <span className="text-3xl text-stone-400">/ {totalQuestions}</span>
      </p>
      <p className="text-xl text-gold-light mb-8">({percentage}%)</p>
      <p className="italic text-parchment mb-8">{getFeedback()}</p>
      <button
        onClick={onPlayAgain}
        className="px-8 py-3 bg-gold hover:bg-gold-light text-stone-850 font-bold rounded-lg transition-colors text-lg"
      >
        Play Again
      </button>
    </div>
  );
};

export default ScoreScreen;
