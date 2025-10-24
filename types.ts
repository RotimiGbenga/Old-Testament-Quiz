
export type QuizCategory = 'Kings' | 'Prophets' | 'Events' | 'Mixed';
export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion {
  question: string;
  correctAnswer: string;
  distractors: string[];
  explanations: {
    distractor: string;
    explanation: string;
  }[];
  feedback: string;
}
