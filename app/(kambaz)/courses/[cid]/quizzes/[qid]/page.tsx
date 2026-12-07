"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { canGrade, isFaculty, useAccountContext } from "../../../../account/AccountContext";
import { useQuizzesStore, type Attempt, type Quiz, type Solutions } from "../../../../store/quizzesStore";
import QuizResults from "../QuizResults";
import QuizError, { quizErrorMessage, serverMessage } from "../QuizError";
import * as client from "../client";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_ANSWERS,
  NEEDS_QUESTION,
  attemptsAllowed,
  canPublish,
  availability,
  formatDate,
  totalPoints,
} from "../quizUtils";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const courseId = String(cid);
  const quizId = String(qid);
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const grader = canGrade(currentUser);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz | null>(
    () => useQuizzesStore.getState().findQuiz(quizId) ?? null,
  );
  const [attempts, setAttempts] = useState<{
    count: number;
    latest: Attempt | null;
    inProgress: boolean;
    solutions: Solutions;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  useEffect(() => {
    if (!currentUser || canGrade(currentUser)) return;
    client.findMyAttempts(quizId).then(setAttempts).catch((e) => console.error("Unable to load attempts", e));
  }, [quizId, currentUser]);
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

  const onTogglePublish = async () => {
    if (!quiz) return;
    try {
      const saved = await client.updateQuiz({ ...quiz, published: !quiz.published });
      updateQuiz(saved);
      setQuiz(saved);
      setActionError(null);
    } catch (e) {
      console.error("Unable to publish quiz", e);
      setActionError(serverMessage(e, "Unable to change the quiz."));
    }
  };

  if (error) return <QuizError courseId={courseId} message={error} />;
  if (!quiz) return null;

  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const status = availability(quiz);
  const canStart =
    status.open &&
    quiz.published &&
    (!!attempts?.inProgress || (attempts?.count ?? 0) < attemptsAllowed(quiz));
  const rows: [string, string][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType]],
    ["Points", String(totalPoints(quiz))],
    ["Assignment Group", ASSIGNMENT_GROUPS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "No limit"],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ...(quiz.multipleAttempts
      ? ([["How Many Attempts", String(quiz.howManyAttempts)]] as [string, string][])
      : []),
    ["Show Correct Answers", SHOW_ANSWERS[quiz.showCorrectAnswers]],
    // students only learn whether there is one
    ["Access Code", quiz.accessCode || (quiz.hasAccessCode ? "Required" : "None")],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];

  return (
    <div id="wd-quiz-details" className="max-w-2xl">
      {grader && (
        <div className="flex justify-end gap-2 border-b pb-3">
          {faculty && (
          <button
            type="button"
            id="wd-quiz-publish-toggle"
            onClick={onTogglePublish}
            disabled={!quiz.published && !canPublish(quiz)}
            title={!quiz.published && !canPublish(quiz) ? NEEDS_QUESTION : undefined}
            className={`rounded border px-3 py-1 text-sm ${
              quiz.published ? "bg-green-700 text-white" : "bg-white"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {quiz.published ? "✅ Published" : "🚫 Unpublished"}
          </button>
          )}
          <Link href={`${base}/grading`} id="wd-grade-attempts" className="rounded border px-3 py-1 text-sm">
            Grade Attempts
          </Link>
          <Link href={`${base}/preview`} className="rounded border px-3 py-1 text-sm">
            Preview
          </Link>
          {faculty && (
            <Link href={`${base}/edit`} className="rounded border px-3 py-1 text-sm">
              Edit
            </Link>
          )}
        </div>
      )}
      {actionError && (
        <p id="wd-quiz-action-error" className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {actionError}
        </p>
      )}
      <h2 className="my-3 text-2xl font-bold">{quiz.title}</h2>
      <div
        className="mb-3 text-sm"
        dangerouslySetInnerHTML={{ __html: quiz.description }}
      />
      <p className="mb-3 text-sm">
        <b>{status.label}</b>
      </p>
      <dl className="grid grid-cols-[220px_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-4 w-full border-t text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="p-2">Due</th>
            <th className="p-2">Available from</th>
            <th className="p-2">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="p-2">{formatDate(quiz.dueDate) || "—"}</td>
            <td className="p-2">{formatDate(quiz.availableDate) || "—"}</td>
            <td className="p-2">{formatDate(quiz.untilDate) || "—"}</td>
          </tr>
        </tbody>
      </table>
      {!grader && (
        <div className="mt-4 text-center">
          <p className="mb-2 text-sm">
            Attempts: {attempts?.count ?? 0} of {attemptsAllowed(quiz)}
          </p>
          <Link
            href={`${base}/take`}
            id="wd-start-quiz"
            aria-disabled={!canStart}
            className={`rounded bg-red-700 px-4 py-2 text-sm text-white ${
              canStart ? "" : "pointer-events-none opacity-50"
            }`}
          >
            {attempts?.inProgress ? "Resume Quiz" : "Start Quiz"}
          </Link>
        </div>
      )}
      {!grader && attempts?.latest && (
        <div id="wd-last-attempt" className="mt-6">
          <h3 className="mb-2 text-lg font-bold">
            Last Attempt (attempt {attempts.latest.attempt}, {formatDate(attempts.latest.submittedAt)})
          </h3>
          <QuizResults
            quiz={quiz}
            result={attempts.latest}
            solutions={attempts.solutions}
          />
        </div>
      )}
    </div>
  );
}
