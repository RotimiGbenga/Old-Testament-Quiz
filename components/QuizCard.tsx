import React, { useState, useMemo, useEffect } from 'react';
import { QuizQuestion } from '../types';

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
  hintsRemaining: number;
  onUseHint: () => void;
  gameMode: 'classic' | 'timed';
  timeLeft: number;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const QuizCard: React.FC<QuizCardProps> = ({ question, questionNumber, totalQuestions, onAnswer, onNext, hintsRemaining, onUseHint, gameMode, timeLeft }) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [hintedOptions, setHintedOptions] = useState<string[]>([]);

  const options = useMemo(() => {
    return shuffleArray([...question.distractors, question.correctAnswer]);
  }, [question]);

  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer(null);
    setIsAnswered(false);
    setIsFadingOut(false);
    setHintedOptions([]);
  }, [question]);

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;

    const isCorrect = option === question.correctAnswer;
    setSelectedAnswer(option);
    setIsAnswered(true);
    onAnswer(isCorrect);
  };

  const handleNextClick = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onNext();
    }, 300); // Wait for fade-out animation to complete
  };
  
  const handleHintClick = () => {
    if (hintsRemaining <= 0 || isAnswered) return;

    // Find an incorrect option that hasn't been hinted at yet
    const optionToReveal = options.find(opt => 
      opt !== question.correctAnswer && !hintedOptions.includes(opt)
    );

    if (optionToReveal) {
      setHintedOptions(prev => [...prev, optionToReveal]);
      onUseHint();
    }
  };


  const getButtonClass = (option: string) => {
    if (hintedOptions.includes(option)) {
      return 'bg-stone-600 opacity-60 cursor-not-allowed';
    }
    
    if (!isAnswered) {
      return 'bg-stone-700 hover:bg-stone-600';
    }
    
    const isCorrect = option === question.correctAnswer;
    const isSelectedIncorrect = option === selectedAnswer && !isCorrect;

    if (isCorrect) {
      return 'bg-green-700/80 ring-2 ring-green-400 animate-pulse';
    }
    if (isSelectedIncorrect) {
      return 'bg-red-700/80 ring-2 ring-red-400 animate-shake';
    }
    return 'bg-stone-700 opacity-50';
  };
  
  const isSelectionCorrect = isAnswered && selectedAnswer === question.correctAnswer;
  const isSelectionIncorrect = isAnswered && selectedAnswer !== question.correctAnswer;
  const incorrectFeedback = isSelectionIncorrect && selectedAnswer
    ? question.explanations.find(e => e.distractor === selectedAnswer)?.explanation
    : null;

  return (
    <div className={`bg-stone-800/50 backdrop-blur-sm border border-gold/20 p-6 md:p-8 rounded-xl shadow-2xl w-full ${isFadingOut ? 'animate-fade-out' : 'animate-fade-in'}`}>
      <div className="flex justify-between items-baseline mb-4">
        <p className="text-sm font-semibold text-gold tracking-widest">
          QUESTION {questionNumber} / {totalQuestions}
        </p>
        {gameMode === 'timed' && (
          <p className={`text-lg font-bold tracking-wider ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-gold-light'}`}>
            {timeLeft}s
          </p>
        )}
      </div>
      <h3 className="text-2xl md:text-3xl font-serif text-gold-light mb-6 leading-relaxed min-h-[7rem] flex items-center justify-center text-center">
        {question.question}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => handleOptionClick(option)}
            disabled={isAnswered || hintedOptions.includes(option)}
            className={`w-full p-4 rounded-lg text-lg font-semibold text-parchment transition-all duration-300 transform hover:scale-105 disabled:transform-none ${getButtonClass(option)}`}
          >
            {option}
          </button>
        ))}
      </div>
      
      <div className="min-h-[6rem] flex items-center justify-center text-center px-2 py-4">
        {isAnswered && (
          <div className="text-sm text-stone-300 bg-stone-900/40 p-3 rounded-lg border border-stone-700 animate-fade-in w-full">
            {isSelectionCorrect && (
              <p className="mb-2 font-semibold text-green-400">Correct!</p>
            )}
            {isSelectionIncorrect && incorrectFeedback && (
              <p className="mb-2">
                <span className="font-bold text-red-400">Not quite:</span> {incorrectFeedback}
              </p>
            )}
             <p>
              <span className="font-bold text-gold-light">Context:</span> {question.feedback}
            </p>
          </div>
        )}
      </div>

      <div className="min-h-[52px] flex items-center justify-center">
        {isAnswered ? (
          <button
            onClick={handleNextClick}
            className="w-full md:w-auto px-10 py-3 bg-gold hover:bg-gold-light text-stone-850 font-bold rounded-lg transition-colors text-lg animate-fade-in"
          >
            {questionNumber === totalQuestions ? 'Finish Quiz' : 'Next Question'}
          </button>
        ) : (
          <div className="w-full flex justify-between items-center">
            {hintsRemaining > 0 ? (
              <button
                onClick={handleHintClick}
                disabled={hintsRemaining <= 0}
                className="px-6 py-2 border border-gold/50 text-gold-light hover:bg-gold/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                💡 Use Hint ({hintsRemaining} left)
              </button>
            ) : <div />}
            <button
              onClick={handleNextClick}
              className="px-6 py-2 text-stone-400 hover:text-white hover:bg-stone-700/50 rounded-lg transition-colors"
            >
              Skip Question →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizCard;
