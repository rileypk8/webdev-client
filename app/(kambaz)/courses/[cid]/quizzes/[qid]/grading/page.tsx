"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuizError, { quizErrorMessage } from "../../QuizError";
import QuizResults from "../../QuizResults";
import { canGrade, useAccountContext } from "../../../../../account/AccountContext";
import type { Attempt, Quiz, Solutions } from "../../../../../store/quizzesStore";
import { useQuizzesStore } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import { formatDate, totalPoints } from "../../quizUtils";

export default function GradeAttempts() {
  const { cid, qid } = useParams();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const quizId = String(qid);
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [students, setStudents] = useState<client.StudentAttempts[]>([]);
  const [solutions, setSolutions] = useState<Solutions>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  useEffect(() => {
    const load = async () => {
      const [loaded, attempts] = await Promise.all([
        client.findQuizById(quizId),
        client.findAttemptsForQuiz(quizId),
      ]);
      setQuiz(loaded);
      upsertQuiz(loaded);
      setStudents(attempts.students);
      setSolutions(attempts.solutions);
    };
    load().catch((e) => {
      console.error("Unable to load attempts", e);
      setError(quizErrorMessage(e));
    });
  }, [quizId, upsertQuiz]);

  const onPoints = async (attempt: Attempt, questionId: string, points: number | null) => {
    try {
      const saved = await client.setAnswerPoints(quizId, attempt._id, questionId, points);
      setStudents(
        students.map((s) => (s.latest._id === saved._id ? { ...s, latest: saved } : s)),
      );
      setSaveError(null);
    } catch (e) {
      console.error("Unable to save points", e);
      setSaveError("Unable to save the points.");
    }
  };

  if (error) return <QuizError courseId={String(cid)} message={error} />;
  if (!canGrade(currentUser) || !quiz) return null;

  return (
    <div id="wd-quiz-grading" className="max-w-2xl">
      <h2 className="text-2xl font-bold">{quiz.title}: Attempts</h2>
      <p className="mb-3 text-sm text-gray-500">
        Each student&rsquo;s last attempt. Change the points an answer earned to correct it.
      </p>
      {saveError && (
        <p className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">{saveError}</p>
      )}
      {students.length === 0 && <p className="text-gray-500">No attempts yet.</p>}
      <ul className="flex flex-col gap-2">
        {students.map(({ user, count, latest }) => (
          <li key={user._id} className="wd-student-attempt rounded border">
            <button
              type="button"
              className="flex w-full items-center justify-between p-3 text-left"
              onClick={() => setOpen(open === user._id ? null : user._id)}
            >
              <span className="font-semibold">
                {user.firstName} {user.lastName}{" "}
                <span className="text-sm font-normal text-gray-500">({user.username})</span>
              </span>
              <span className="text-sm">
                {count} attempt{count === 1 ? "" : "s"} | {formatDate(latest.submittedAt)} |{" "}
                <b>
                  {latest.score} / {totalPoints(quiz)}
                </b>
              </span>
            </button>
            {open === user._id && (
              <div className="border-t p-3">
                <QuizResults quiz={quiz} result={latest} solutions={solutions} />
                <div className="mt-3 flex flex-col gap-2 border-t pt-3">
                  <p className="text-sm font-semibold">Points earned</p>
                  {quiz.questions.map((question, i) => {
                    const entry = latest.answers.find((a) => a.question === question._id);
                    const earned = entry?.points ?? (entry?.correct ? question.points : 0);
                    return (
                      <label key={question._id} className="flex items-center gap-2 text-sm">
                        <span className="w-48 truncate">
                          Question {i + 1}: {question.title}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={question.points}
                          step={0.5}
                          className="wd-points w-20 rounded border px-2 py-1"
                          defaultValue={earned}
                          key={`${latest._id}-${question._id}-${earned}`}
                          onBlur={(e) => {
                            const value = Number(e.target.value);
                            if (e.target.value !== "" && value !== earned) {
                              onPoints(latest, question._id, value);
                            }
                          }}
                        />
                        <span>/ {question.points}</span>
                        {entry?.points != null && (
                          <button
                            type="button"
                            className="text-xs text-red-700 underline"
                            onClick={() => onPoints(latest, question._id, null)}
                          >
                            Reset
                          </button>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Link
        href={`/courses/${cid}/quizzes/${quizId}`}
        className="mt-4 block text-sm text-blue-700 hover:underline"
      >
        Back to the quiz
      </Link>
    </div>
  );
}
