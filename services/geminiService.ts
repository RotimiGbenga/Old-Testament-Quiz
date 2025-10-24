
import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, QuizCategory, QuizDifficulty } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function fetchQuizQuestions(category: QuizCategory, difficulty: QuizDifficulty): Promise<QuizQuestion[]> {
  const model = "gemini-2.5-flash";
  
  let promptIntro = `Generate a list of 10 diverse bible quiz questions about the interactions between kings and prophets in the Old Testament.`;

  switch (category) {
    case 'Kings':
      promptIntro = `Generate a list of 10 bible quiz questions focused specifically on the KINGS of the Old Testament. Questions should cover their reigns, key decisions, and interactions with prophets.`;
      break;
    case 'Prophets':
      promptIntro = `Generate a list of 10 bible quiz questions focused specifically on the PROPHETS of the Old Testament. Questions should cover their prophecies, ministries, and interactions with kings.`;
      break;
    case 'Events':
      promptIntro = `Generate a list of 10 bible quiz questions focused on SPECIFIC EVENTS involving kings and prophets in the Old Testament. Questions should describe an event and ask for a key detail, king, or prophet involved.`;
      break;
    case 'Mixed':
    default:
      // The default prompt is already good for 'Mixed'
      break;
  }

  let promptDifficultyInstruction = '';
  switch (difficulty) {
    case 'Easy':
      promptDifficultyInstruction = `The questions should be EASY difficulty, focusing on very well-known figures and events (e.g., David and Goliath, Solomon's wisdom, Elijah on Mount Carmel). Distractors can be more obviously incorrect.`;
      break;
    case 'Medium':
      promptDifficultyInstruction = `The questions should be MEDIUM difficulty, covering a broader range of figures and events. Distractors should be plausible and require some thought.`;
      break;
    case 'Hard':
      promptDifficultyInstruction = `The questions should be HARD difficulty, focusing on obscure details, minor kings or prophets, specific prophecies, or complex dynastic successions. Distractors should be very plausible and designed to challenge knowledgeable individuals.`;
      break;
  }

  const prompt = `${promptIntro} ${promptDifficultyInstruction} Ensure the information is biblically accurate.

Include a mix of question formats appropriate to the category. Provide a variety of kings and prophets beyond the most famous pairs. For each question, provide one correct answer and three plausible but incorrect answers (distractors). For each distractor, provide a brief, one-sentence explanation for why it is incorrect. Structure these explanations as an array of objects, where each object contains a 'distractor' field (the incorrect answer) and an 'explanation' field. Finally, for each question, provide a brief "feedback" string containing the relevant scripture reference or a short biblical context (e.g., "See 1 Samuel 15 for the story of Saul's disobedience.").`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: {
              type: Type.STRING,
              description: "The full text of the quiz question."
            },
            correctAnswer: {
              type: Type.STRING,
              description: "The correct answer to the question."
            },
            distractors: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "An array of 3 plausible, incorrect answers."
            },
            explanations: {
              type: Type.ARRAY,
              description: "An array of objects, where each object contains a distractor and its corresponding explanation.",
              items: {
                type: Type.OBJECT,
                properties: {
                  distractor: {
                    type: Type.STRING,
                    description: "The incorrect answer (distractor)."
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "The explanation for why the distractor is incorrect."
                  }
                },
                required: ["distractor", "explanation"]
              }
            },
            feedback: {
              type: Type.STRING,
              description: "A brief biblical context or scripture reference for the question, displayed after the user answers."
            }
          },
          required: ["question", "correctAnswer", "distractors", "explanations", "feedback"],
        },
      },
    },
  });

  try {
    const jsonString = response.text.trim();
    const questions = JSON.parse(jsonString);
    
    // Validate that we received an array of questions.
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error("API did not return a valid array of questions.");
    }

    return questions as QuizQuestion[];

  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    console.error("Raw response:", response.text);
    throw new Error("Could not parse quiz questions from the API response.");
  }
}
