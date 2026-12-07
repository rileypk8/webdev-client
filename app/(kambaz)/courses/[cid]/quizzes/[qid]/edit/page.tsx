"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import RichText from "../../RichText";
import QuestionsEditor from "../../QuestionsEditor";
import { isFaculty, useAccountContext } from "../../../../../account/AccountContext";
import { useQuizzesStore, type Quiz } from "../../../../../store/quizzesStore";
import * as client from "../../client";
import QuizError, { quizErrorMessage, serverMessage } from "../../QuizError";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_ANSWERS,
  NEEDS_QUESTION,
  canPublish,
  fromInputValue,
  toInputValue,
  totalPoints,
} from "../../quizUtils";

const field = "border rounded px-2 py-1";

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const upsertQuiz = useQuizzesStore((state) => state.upsertQuiz);
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"details" | "questions">("details");
  const [questionOpen, setQuestionOpen] = useState(false);
  // students with a submitted attempt, whose scores a save won't change
  const [takenBy, setTakenBy] = useState(0);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "questions") {
      setTab("questions");
    }
  }, []);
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
  useEffect(() => {
    client
      .findAttemptsForQuiz(quizId)
      .then(({ students }) => setTakenBy(students.length))
      .catch((e) => console.error("Unable to load attempts", e));
  }, [quizId]);

  const backToList = () => router.push(`/courses/${courseId}/quizzes`);
  const save = async (publish: boolean) => {
    if (!quiz) return;
    try {
      const saved = await client.updateQuiz(
        publish ? { ...quiz, published: true } : quiz,
      );
      updateQuiz(saved);
      if (publish) backToList();
      else router.push(`/courses/${courseId}/quizzes/${quizId}`);
    } catch (e) {
      console.error("Unable to save quiz", e);
      setError(serverMessage(e, "Unable to save the quiz."));
    }
  };

  if (!isFaculty(currentUser)) return null;
  if (error && !quiz) return <QuizError courseId={courseId} message={error} />;
  if (!quiz) return null;
  const set = (changes: Partial<Quiz>) => setQuiz({ ...quiz, ...changes });

  const yesNo = (id: string, key: keyof Quiz) => (
    <select
      id={id}
      className={field}
      value={quiz[key] ? "yes" : "no"}
      onChange={(e) => set({ [key]: e.target.value === "yes" } as Partial<Quiz>)}
    >
      <option value="yes">Yes</option>
      <option value="no">No</option>
    </select>
  );
  const date = (id: string, key: "dueDate" | "availableDate" | "untilDate") => (
    <input
      id={id}
      type="datetime-local"
      className={field}
      value={toInputValue(quiz[key])}
      onChange={(e) => set({ [key]: fromInputValue(e.target.value) })}
    />
  );
  const label = (htmlFor: string, text: string) => (
    <label htmlFor={htmlFor} className="text-right text-sm font-semibold">
      {text}
    </label>
  );

  return (
    <div id="wd-quiz-editor" className="max-w-2xl">
      <div className="flex items-center justify-end gap-3 text-lg">
        <span>Points {totalPoints(quiz)}</span>
        <span>{quiz.published ? "✅ Published" : "🚫 Not Published"}</span>
      </div>
      {takenBy > 0 && (
        <p id="wd-quiz-taken-note" className="mt-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {takenBy === 1 ? "1 student has" : `${takenBy} students have`} taken this quiz.
          Changes won&rsquo;t change their scores.
        </p>
      )}
      <div className="mt-2 flex border-b">
        {(["details", "questions"] as const).map((t) => (
          <button
            key={t}
            type="button"
            id={`wd-quiz-tab-${t}`}
            onClick={() => {
              setTab(t);
              window.history.replaceState(null, "", `?tab=${t}`);
            }}
            className={`px-4 py-2 text-sm capitalize ${
              tab === t ? "border border-b-white" : "text-red-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {error && (
        <p id="wd-quiz-editor-error" className="mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {/* stays mounted on the Details tab so an open question keeps its edits */}
      <div className={tab === "questions" ? "mt-4" : "hidden"}>
        <QuestionsEditor
          questions={quiz.questions}
          onChange={(questions) => set({ questions })}
          onEditingChange={setQuestionOpen}
        />
      </div>
      {tab === "details" && (
      <div className="mt-4 flex flex-col gap-3">
        <input
          id="wd-quiz-title"
          className={`${field} w-full`}
          value={quiz.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <span className="text-sm font-semibold">Quiz Instructions:</span>
        <RichText value={quiz.description} onChange={(description) => set({ description })} />
        <div className="grid grid-cols-[220px_1fr] items-center gap-x-4 gap-y-2">
          {label("wd-quiz-type", "Quiz Type")}
          <select
            id="wd-quiz-type"
            className={field}
            value={quiz.quizType}
            onChange={(e) => set({ quizType: e.target.value as Quiz["quizType"] })}
          >
            {Object.entries(QUIZ_TYPES).map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
          {label("wd-quiz-group", "Assignment Group")}
          <select
            id="wd-quiz-group"
            className={field}
            value={quiz.assignmentGroup}
            onChange={(e) => set({ assignmentGroup: e.target.value as Quiz["assignmentGroup"] })}
          >
            {Object.entries(ASSIGNMENT_GROUPS).map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
          {label("wd-quiz-shuffle", "Shuffle Answers")}
          {yesNo("wd-quiz-shuffle", "shuffleAnswers")}
          {label("wd-quiz-time-limit", "Time Limit (minutes, 0 for none)")}
          <input
            id="wd-quiz-time-limit"
            type="number"
            min={0}
            className={field}
            value={quiz.timeLimit}
            onChange={(e) => set({ timeLimit: Number(e.target.value) || 0 })}
          />
          {label("wd-quiz-multiple", "Multiple Attempts")}
          {yesNo("wd-quiz-multiple", "multipleAttempts")}
          {quiz.multipleAttempts && (
            <>
              {label("wd-quiz-attempts", "How Many Attempts")}
              <input
                id="wd-quiz-attempts"
                type="number"
                min={1}
                className={field}
                value={quiz.howManyAttempts}
                onChange={(e) => set({ howManyAttempts: Math.max(1, Number(e.target.value) || 1) })}
              />
            </>
          )}
          {label("wd-quiz-show-answers", "Show Correct Answers")}
          <select
            id="wd-quiz-show-answers"
            className={field}
            value={quiz.showCorrectAnswers}
            onChange={(e) => set({ showCorrectAnswers: e.target.value as Quiz["showCorrectAnswers"] })}
          >
            {Object.entries(SHOW_ANSWERS).map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
          {label("wd-quiz-access-code", "Access Code")}
          <input
            id="wd-quiz-access-code"
            className={field}
            value={quiz.accessCode}
            onChange={(e) => set({ accessCode: e.target.value })}
          />
          {label("wd-quiz-one-at-a-time", "One Question at a Time")}
          <select
            id="wd-quiz-one-at-a-time"
            className={field}
            value={quiz.oneQuestionAtATime ? "yes" : "no"}
            onChange={(e) => {
              const on = e.target.value === "yes";
              // locking needs one question at a time
              set({
                oneQuestionAtATime: on,
                lockQuestionsAfterAnswering: on && quiz.lockQuestionsAfterAnswering,
              });
            }}
          >
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
          {label("wd-quiz-webcam", "Webcam Required")}
          {yesNo("wd-quiz-webcam", "webcamRequired")}
          {label("wd-quiz-lock", "Lock Questions After Answering")}
          <div className="flex items-center gap-2">
            <select
              id="wd-quiz-lock"
              className={field}
              disabled={!quiz.oneQuestionAtATime}
              value={quiz.lockQuestionsAfterAnswering ? "yes" : "no"}
              onChange={(e) => set({ lockQuestionsAfterAnswering: e.target.value === "yes" })}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {!quiz.oneQuestionAtATime && (
              <span className="text-xs text-gray-500">Needs One Question at a Time</span>
            )}
          </div>
          {label("wd-quiz-due", "Due")}
          {date("wd-quiz-due", "dueDate")}
          {label("wd-quiz-available", "Available from")}
          {date("wd-quiz-available", "availableDate")}
          {label("wd-quiz-until", "Until")}
          {date("wd-quiz-until", "untilDate")}
        </div>
      </div>
      )}
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button type="button" id="wd-quiz-cancel" onClick={backToList} className="rounded border px-4 py-2 text-sm">
          Cancel
        </button>
        {questionOpen && (
          <span id="wd-question-open-hint" className="self-center text-sm text-amber-700">
            Update or cancel the open question first.
          </span>
        )}
        {!questionOpen && !canPublish(quiz) && (
          <span id="wd-needs-question-hint" className="self-center text-sm text-gray-500">
            {NEEDS_QUESTION}.
          </span>
        )}
        <button type="button" id="wd-quiz-save-publish" disabled={questionOpen || !canPublish(quiz)} onClick={() => save(true)} className="rounded border px-4 py-2 text-sm disabled:opacity-50">
          Save &amp; Publish
        </button>
        <button type="button" id="wd-quiz-save" disabled={questionOpen} onClick={() => save(false)} className="rounded bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50">
          Save
        </button>
      </div>
    </div>
  );
}
