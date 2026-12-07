"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { Choice, Quiz } from "../../../store/quizzesStore";

const shuffled = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function QuizRunner({
  quiz,
  deadline,
  saved,
  onAnswersChange,
  onSubmit,
}: {
  quiz: Quiz;
  // when the time runs out, from the server; previews time from now
  deadline?: string | null;
  // answers from before the student left the attempt
  saved?: Record<string, string>;
  // called shortly after the student stops changing answers
  onAnswersChange?: (answers: Record<string, string>) => void;
  onSubmit: (answers: Record<string, string>) => Promise<void>;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>(saved ?? {});
  const [index, setIndex] = useState(() => {
    if (!saved || !(quiz.oneQuestionAtATime && quiz.lockQuestionsAfterAnswering)) return 0;
    // locked answers stay behind: pick up at the first unanswered question
    const next = quiz.questions.findIndex((q) => !(q._id in saved));
    return next === -1 ? quiz.questions.length - 1 : next;
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const questions = quiz.questions;
  // each attempt gets its own order of choices
  const [choiceOrder] = useState(() => {
    const order: Record<string, Choice[]> = {};
    for (const q of quiz.questions) {
      order[q._id] = quiz.shuffleAnswers ? shuffled(q.choices) : q.choices;
    }
    return order;
  });
  const shown = quiz.oneQuestionAtATime ? questions.slice(index, index + 1) : questions;
  // a locked question can't be revisited once the student moves on
  const locked = quiz.oneQuestionAtATime && quiz.lockQuestionsAfterAnswering;

  // time limit in minutes; 0 means no limit
  const [end] = useState(() =>
    deadline
      ? new Date(deadline).getTime()
      : quiz.timeLimit > 0
        ? Date.now() + quiz.timeLimit * 60000
        : null,
  );
  const [remaining, setRemaining] = useState(() =>
    end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0,
  );
  const [timeUp, setTimeUp] = useState(false);
  const submitted = useRef(false);

  const firstAnswers = useRef(answers);
  useEffect(() => {
    if (!onAnswersChange || answers === firstAnswers.current) return;
    const save = setTimeout(() => onAnswersChange(answers), 500);
    return () => clearTimeout(save);
  }, [answers, onAnswersChange]);

  const submit = async () => {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      await onSubmit(answers);
    } catch (e) {
      console.error("Unable to submit quiz", e);
      setError(
        (axios.isAxiosError(e) && e.response?.data?.message) ||
          "Unable to submit the quiz.",
      );
      submitted.current = false;
      setSubmitting(false);
    }
  };
  // the timer calls the latest submit
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    if (end === null) return;
    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(tick);
        setTimeUp(true);
        submitRef.current();
      }
    }, 500);
    return () => clearInterval(tick);
  }, [end]);

  if (questions.length === 0) {
    return <p className="text-gray-500">This quiz has no questions.</p>;
  }

  return (
    <div className="wd-quiz-runner flex flex-col gap-4">
      {end !== null && (
        <p
          className={`wd-timer sticky top-0 z-10 rounded border px-3 py-2 text-sm font-semibold ${
            remaining <= 30 ? "border-red-300 bg-red-50 text-red-800" : "bg-white"
          }`}
        >
          {timeUp
            ? "Time's up: submitting your answers…"
            : `Time remaining: ${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`}
        </p>
      )}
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
                  choiceOrder[question._id].map((c) => (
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
          onClick={() => {
            const unanswered = questions.filter((q) => !answers[q._id]?.trim()).length;
            if (
              unanswered > 0 &&
              !window.confirm(
                `${unanswered === 1 ? "1 question is" : `${unanswered} questions are`} unanswered. Submit anyway?`,
              )
            )
              return;
            submit();
          }}
        >
          Submit Quiz
        </button>
      </div>
    </div>
  );
}
