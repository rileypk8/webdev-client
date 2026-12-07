import axios from "axios";
import type { Attempt, GradedAttempt, Quiz } from "../../../store/quizzesStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};

export const createQuizForCourse = async (courseId: string): Promise<Quiz> => {
  const { data } = await axios.post(`${COURSES_API}/${courseId}/quizzes`, {});
  return data;
};

export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await axios.get(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const updateQuiz = async (quiz: Quiz): Promise<Quiz> => {
  const { data } = await axios.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  const { data } = await axios.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

const withCredentials = axios.create({ withCredentials: true });

export const previewQuiz = async (
  quizId: string,
  answers: Record<string, string>,
): Promise<GradedAttempt> => {
  const { data } = await axios.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};

export const submitAttempt = async (
  quizId: string,
  answers: Record<string, string>,
  accessCode: string,
): Promise<Attempt> => {
  const { data } = await withCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    answers,
    accessCode,
  });
  return data;
};

export const findMyAttempts = async (
  quizId: string,
): Promise<{ count: number; latest: Attempt | null }> => {
  const { data } = await withCredentials.get(`${QUIZZES_API}/${quizId}/attempts/current`);
  return data;
};

export const findMyLatestAttempts = async (courseId: string): Promise<Attempt[]> => {
  const { data } = await withCredentials.get(
    `${COURSES_API}/${courseId}/quizzes/attempts/current`,
  );
  return data;
};
