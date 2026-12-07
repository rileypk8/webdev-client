import axios from "axios";
import type { Attempt, GradedAttempt, Quiz, Solutions } from "../../../store/quizzesStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

const withCredentials = axios.create({ withCredentials: true });

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await withCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};

export const createQuizForCourse = async (courseId: string): Promise<Quiz> => {
  const { data } = await withCredentials.post(`${COURSES_API}/${courseId}/quizzes`, {});
  return data;
};

export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await withCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const updateQuiz = async (quiz: Quiz): Promise<Quiz> => {
  const { data } = await withCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  const { data } = await withCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const previewQuiz = async (
  quizId: string,
  answers: Record<string, string>,
): Promise<GradedAttempt & { solutions: Solutions }> => {
  const { data } = await withCredentials.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};

// the server checks the access code, starts or resumes the attempt, and sends the questions
export const startAttempt = async (
  quizId: string,
  accessCode: string,
): Promise<{
  attempt: string;
  startedAt: string;
  deadline: string | null;
  answers: Record<string, string>;
  quiz: Quiz;
}> => {
  const { data } = await withCredentials.post(`${QUIZZES_API}/${quizId}/attempts/start`, {
    accessCode,
  });
  return data;
};

// the answers so far, for when the student comes back to the attempt
export const saveAnswers = async (quizId: string, answers: Record<string, string>) => {
  await withCredentials.put(`${QUIZZES_API}/${quizId}/attempts/current/answers`, { answers });
};

export const submitAttempt = async (
  quizId: string,
  answers: Record<string, string>,
): Promise<Attempt> => {
  const { data } = await withCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, { answers });
  return data;
};

export const findMyAttempts = async (
  quizId: string,
): Promise<{
  count: number;
  latest: Attempt | null;
  inProgress: boolean;
  solutions: Solutions;
}> => {
  const { data } = await withCredentials.get(`${QUIZZES_API}/${quizId}/attempts/current`);
  return data;
};

export const findMyLatestAttempts = async (courseId: string): Promise<Attempt[]> => {
  const { data } = await withCredentials.get(
    `${COURSES_API}/${courseId}/quizzes/attempts/current`,
  );
  return data;
};

export type StudentAttempts = {
  user: { _id: string; username: string; firstName: string; lastName: string };
  count: number;
  latest: Attempt;
};

export const findAttemptsForQuiz = async (
  quizId: string,
): Promise<{ students: StudentAttempts[]; solutions: Solutions }> => {
  const { data } = await withCredentials.get(`${QUIZZES_API}/${quizId}/attempts`);
  return data;
};

// null clears the override
export const setAnswerPoints = async (
  quizId: string,
  attemptId: string,
  questionId: string,
  points: number | null,
): Promise<Attempt> => {
  const { data } = await withCredentials.put(
    `${QUIZZES_API}/${quizId}/attempts/${attemptId}/answers/${questionId}`,
    { points },
  );
  return data;
};
