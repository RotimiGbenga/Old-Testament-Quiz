
import React, { useState, useEffect, useCallback } from 'react';
import { QuizQuestion, QuizCategory, QuizDifficulty } from './types';
import { fetchQuizQuestions } from './services/geminiService';
import QuizCard from './components/QuizCard';
import ScoreScreen from './components/ScoreScreen';
import LoadingSpinner from './components/LoadingSpinner';
import GameModeSelector from './components/GameModeSelector';

type QuizState = 'menu' | 'loading' | 'playing' | 'finished' | 'error';

const MAX_HINTS = 3;
const QUIZ_DURATION = 60; // seconds

const App: React.FC = () => {
  const [quizState, setQuizState] = useState<QuizState>('menu');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hints, setHints] = useState(MAX_HINTS);
  const [error, setError] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<'classic' | 'timed' | null>(null);
  const [gameCategory, setGameCategory] = useState<QuizCategory | null>(null);
  const [gameDifficulty, setGameDifficulty] = useState<QuizDifficulty | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);

  const startQuiz = useCallback(async (category: QuizCategory, difficulty: QuizDifficulty, mode: 'classic' | 'timed') => {
    setGameMode(mode);
    setGameCategory(category);
    setGameDifficulty(difficulty);
    setQuizState('loading');
    setError(null);
    setScore(0);
    setCurrentQuestionIndex(0);
    setHints(MAX_HINTS);
    if (mode === 'timed') {
      setTimeLeft(QUIZ_DURATION);
    }
    try {
      const fetchedQuestions = await fetchQuizQuestions(category, difficulty);
      setQuestions(fetchedQuestions);
      setQuizState('playing');
    } catch (err) {
      console.error(err);
      setError('Failed to generate the quiz. Please try again.');
      setQuizState('error');
    }
  }, []);

  useEffect(() => {
    if (quizState !== 'playing' || gameMode !== 'timed') {
      return;
    }

    if (timeLeft <= 0) {
      setQuizState('finished');
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [quizState, gameMode, timeLeft]);


  const handleAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setScore(prevScore => prevScore + 1);
    }
  };

  const handleUseHint = () => {
    if (hints > 0) {
      setHints(prevHints => prevHints - 1);
    }
  };

  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex);
    } else {
      setQuizState('finished');
    }
  };
  
  const handlePlayAgain = () => {
    setQuizState('menu');
    setGameMode(null);
    setGameCategory(null);
    setGameDifficulty(null);
  };


  const renderContent = () => {
    switch (quizState) {
      case 'menu':
        return <GameModeSelector onSelectMode={startQuiz} />;
      case 'loading':
        return <LoadingSpinner />;
      case 'error':
        return (
          <div className="text-center text-red-400">
            <p>{error}</p>
            <button
              onClick={() => startQuiz(gameCategory || 'Mixed', gameDifficulty || 'Medium', gameMode || 'classic')}
              className="mt-4 px-6 py-2 bg-gold hover:bg-gold-light text-stone-850 font-bold rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        );
      case 'playing':
        return (
          <QuizCard
            question={questions[currentQuestionIndex]}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
            onAnswer={handleAnswer}
            onNext={handleNextQuestion}
            hintsRemaining={hints}
            onUseHint={handleUseHint}
            gameMode={gameMode!}
            timeLeft={timeLeft}
          />
        );
      case 'finished':
        return (
          <ScoreScreen
            score={score}
            totalQuestions={questions.length}
            onPlayAgain={handlePlayAgain}
            timeUp={gameMode === 'timed' && timeLeft <= 0}
          />
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-850 to-stone-900 text-parchment font-sans flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-gold-light tracking-wide">Old Testament</h1>
        <h2 className="text-2xl md:text-3xl font-serif text-parchment">Kings & Prophets Quiz</h2>
      </div>
      <div className="w-full max-w-2xl min-h-[24rem] flex items-center justify-center">
        {renderContent()}
      </div>
       <footer className="text-center mt-8 text-sm text-stone-400">
        <p>Quiz content generated by Google's Gemini API.</p>
      </footer>
    </main>
  );
};

export default App;
