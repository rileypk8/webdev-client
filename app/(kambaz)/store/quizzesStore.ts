"use client";

import { create } from "zustand";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

// students get questions without the correct answers
export type Choice = { _id: string; text: string; correct?: boolean };

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  published: boolean;
  quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
  assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers:
    | "IMMEDIATELY"
    | "AFTER_LAST_ATTEMPT"
    | "AFTER_DUE_DATE"
    | "NEVER";
  accessCode?: string;
  hasAccessCode?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate?: string | null;
  availableDate?: string | null;
  untilDate?: string | null;
  questions: Question[];
};

export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  attempt: number;
  submittedAt: string;
  score: number;
  answers: {
    question: string;
    answer: string;
    correct: boolean;
    // a grader's override of the points this answer earned
    points?: number | null;
  }[];
};

export type GradedAttempt = Pick<Attempt, "score" | "answers">;

// the correct answer of each question as text, when the student may see it
export type Solutions = Record<string, string> | null;

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
  updateQuiz: (quiz: Quiz) => void;
  // adds the quiz, or replaces the cached copy
  upsertQuiz: (quiz: Quiz) => void;
  findQuiz: (quizId: string) => Quiz | undefined;
};

export const useQuizzesStore = create<QuizzesStore>((set, get) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  upsertQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.some((q) => q._id === quiz._id)
        ? state.quizzes.map((q) => (q._id === quiz._id ? quiz : q))
        : [...state.quizzes, quiz],
    })),
  findQuiz: (quizId) => get().quizzes.find((q) => q._id === quizId),
}));
