"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuizRunner from "../../QuizRunner";
import QuizResults from "../../QuizResults";
import { canGrade, isFaculty, useAccountContext } from "../../../../../account/AccountContext";
import type { GradedAttempt, Quiz, Solutions } from "../../../../../store/quizzesStore";
import { useQuizzesStore } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import QuizError, { quizErrorMessage } from "../../QuizError";

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const quizId = String(qid);
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [result, setResult] = useState<(GradedAttempt & { solutions: Solutions }) | null>(null);
  // changing the key starts the quiz over
  const [run, setRun] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    client
      .findQuizById(quizId)
      .then((loaded) => {
        setQuiz(loaded);
        upsertQuiz(loaded);
      })
      .catch((e) => {
        console.error("Unable to load quiz", e);
        setError(quizErrorMessage(e));
      });
  }, [quizId, upsertQuiz]);

  if (!canGrade(currentUser)) return null;
  if (error) return <QuizError courseId={String(cid)} message={error} />;
  if (!quiz) return null;

  return (
    <div id="wd-quiz-preview" className="max-w-2xl">
      <h2 className="text-2xl font-bold">{quiz.title}</h2>
      <p className="my-3 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
        This is a preview of the quiz. Your answers are not saved.
      </p>
      <div className="mb-3" dangerouslySetInnerHTML={{ __html: quiz.description }} />
      {result ? (
        <>
          <QuizResults quiz={quiz} result={result} solutions={result.solutions} />
          <button
            type="button"
            className="mt-3 rounded border px-3 py-1 text-sm"
            onClick={() => {
              setResult(null);
              setRun(run + 1);
            }}
          >
            Preview Again
          </button>
        </>
      ) : (
        <QuizRunner
          key={run}
          quiz={quiz}
          onSubmit={async (answers) => setResult(await client.previewQuiz(quizId, answers))}
        />
      )}
      {isFaculty(currentUser) && (
      <Link
        id="wd-edit-quiz"
        href={`/courses/${cid}/quizzes/${quizId}/edit?tab=questions`}
        className="mt-4 block rounded border bg-gray-50 px-3 py-2 text-sm"
      >
        ✎ Keep Editing This Quiz
      </Link>
      )}
    </div>
  );
}
