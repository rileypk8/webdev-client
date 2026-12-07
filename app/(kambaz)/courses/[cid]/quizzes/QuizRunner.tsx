"use client";

import { useState } from "react";
import type { Quiz } from "../../../store/quizzesStore";

export default function QuizRunner({
  quiz,
  onSubmit,
}: {
  quiz: Quiz;
  onSubmit: (answers: Record<string, string>) => Promise<void>;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const questions = quiz.questions;
  const shown = quiz.oneQuestionAtATime ? questions.slice(index, index + 1) : questions;
  // a locked question can't be revisited once the student moves on
  const locked = quiz.oneQuestionAtATime && quiz.lockQuestionsAfterAnswering;

  const submit = async () => {
    setSubmitting(true);
    try {
      await onSubmit(answers);
    } catch (e) {
      console.error("Unable to submit quiz", e);
      setError("Unable to submit the quiz.");
      setSubmitting(false);
    }
  };

  if (questions.length === 0) {
    return <p className="text-gray-500">This quiz has no questions.</p>;
  }

  return (
    <div className="wd-quiz-runner flex flex-col gap-4">
      {locked && (
        <p className="wd-lock-note rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-900">
          Questions lock once you move on: you can&rsquo;t go back to change an answer.
        </p>
      )}
      {shown.map((question) => {
        const n = questions.indexOf(question) + 1;
        const set = (value: string) => setAnswers({ ...answers, [question._id]: value });
        return (
          <div key={question._id} className="wd-quiz-question rounded border">
            <div className="flex justify-between border-b bg-gray-100 p-3 font-semibold">
              <span>Question {n}</span>
              <span>{question.points} pts</span>
            </div>
            <div className="p-3">
              <div dangerouslySetInnerHTML={{ __html: question.question }} />
              <div className="mt-3 flex flex-col gap-2">
                {question.type === "MULTIPLE_CHOICE" &&
                  question.choices.map((c) => (
                    <label key={c._id} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={question._id}
                        checked={answers[question._id] === c._id}
                        onChange={() => set(c._id)}
                      />
                      {c.text}
                    </label>
                  ))}
                {question.type === "TRUE_FALSE" &&
                  ["true", "false"].map((value) => (
                    <label key={value} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={question._id}
                        checked={answers[question._id] === value}
                        onChange={() => set(value)}
                      />
                      {value === "true" ? "True" : "False"}
                    </label>
                  ))}
                {question.type === "FILL_IN_BLANK" && (
                  <input
                    className="wd-blank-answer rounded border px-2 py-1"
                    value={answers[question._id] ?? ""}
                    onChange={(e) => set(e.target.value)}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
      {quiz.oneQuestionAtATime && (
        <div className="flex justify-between">
          {locked ? (
            <span />
          ) : (
            <button
              type="button"
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </button>
          )}
          <button
            type="button"
            className="wd-quiz-next rounded border px-3 py-1 text-sm disabled:opacity-50"
            disabled={index === questions.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            Next
          </button>
        </div>
      )}
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}
      <div className="flex justify-end rounded border p-3">
        <button
          type="button"
          id="wd-submit-quiz"
          className="rounded border px-4 py-2 text-sm disabled:opacity-50"
          disabled={submitting}
          onClick={submit}
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}
