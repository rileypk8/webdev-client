"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QuizRunner from "../../QuizRunner";
import { canGrade, useAccountContext } from "../../../../../account/AccountContext";
import type { Quiz } from "../../../../../store/quizzesStore";
import { useQuizzesStore } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import { attemptsAllowed, availability } from "../../quizUtils";
import QuizError, { quizErrorMessage } from "../../QuizError";

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const quizId = String(qid);
  const details = `/courses/${cid}/quizzes/${quizId}`;
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [code, setCode] = useState("");
  const [started, setStarted] = useState(false);
  const [deadline, setDeadline] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, string>>({});
  // the quiz with its questions, from the start of the attempt
  const begin = useCallback(
    async (accessCode: string) => {
      const attempt = await client.startAttempt(quizId, accessCode);
      setQuiz(attempt.quiz);
      setDeadline(attempt.deadline);
      setSaved(attempt.answers);
      setStarted(true);
    },
    [quizId],
  );
  const saveAnswers = useCallback(
    (answers: Record<string, string>) => {
      client
        .saveAnswers(quizId, answers)
        .catch((e) => console.error("Unable to save answers", e));
    },
    [quizId],
  );
  const [codeError, setCodeError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // graders preview a quiz instead of taking it
  useEffect(() => {
    if (canGrade(currentUser)) router.replace(`${details}/preview`);
  }, [currentUser, details, router]);
  useEffect(() => {
    const load = async () => {
      const [loaded, attempts] = await Promise.all([
        client.findQuizById(quizId),
        client.findMyAttempts(quizId),
      ]);
      // nothing to take: back to the details
      if (
        !loaded.published ||
        !availability(loaded).open ||
        (!attempts.inProgress && attempts.count >= attemptsAllowed(loaded))
      ) {
        router.replace(details);
        return;
      }
      setQuiz(loaded);
      upsertQuiz(loaded);
      if (!loaded.hasAccessCode) await begin("");
    };
    load().catch((e) => {
      console.error("Unable to load quiz", e);
      setError(quizErrorMessage(e));
    });
  }, [quizId, details, router, begin, upsertQuiz]);

  if (error) return <QuizError courseId={String(cid)} message={error} />;
  if (!currentUser || canGrade(currentUser)) return null;
  if (!quiz) return null;

  if (!started) {
    return (
      <div id="wd-quiz-access" className="flex max-w-xs flex-col gap-2">
        <h2 className="text-xl font-bold">{quiz.title}</h2>
        <label htmlFor="wd-access-code" className="text-sm font-semibold">
          Access Code
        </label>
        <input
          id="wd-access-code"
          type="password"
          className="rounded border px-2 py-1"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {codeError && <p className="text-sm text-red-700">{codeError}</p>}
        <button
          type="button"
          id="wd-access-submit"
          className="rounded bg-red-700 px-3 py-1 text-sm text-white"
          onClick={async () => {
            try {
              await begin(code);
            } catch {
              setCodeError("Wrong access code.");
            }
          }}
        >
          Start
        </button>
      </div>
    );
  }

  return (
    <div id="wd-quiz-take" className="max-w-2xl">
      <h2 className="text-2xl font-bold">{quiz.title}</h2>
      <div className="my-3" dangerouslySetInnerHTML={{ __html: quiz.description }} />
      <QuizRunner
        quiz={quiz}
        deadline={deadline}
        saved={saved}
        onAnswersChange={saveAnswers}
        onSubmit={async (answers) => {
          await client.submitAttempt(quizId, answers);
          router.push(details);
        }}
      />
    </div>
  );
}
