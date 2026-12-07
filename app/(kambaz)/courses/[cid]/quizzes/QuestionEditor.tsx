"use client";

import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import RichText from "./RichText";
import type { Choice, Question, QuestionType } from "../../../store/quizzesStore";

const field = "border rounded px-2 py-1";

export const TYPE_LABELS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

const newChoice = (correct = false): Choice => ({
  _id: crypto.randomUUID(),
  text: "",
  correct,
});

// the editor always has the full question
type Draft = Question & { possibleAnswers: string[] };

export const newQuestion = (): Draft => ({
  _id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [newChoice(true), newChoice()],
  correctAnswer: true,
  possibleAnswers: [""],
});

const HINTS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK: "Enter your question text, then define all possible correct answers for the blank. Answers are not case sensitive.",
};

export default function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<Draft>({
    ...question,
    possibleAnswers: question.possibleAnswers ?? [],
  });
  const set = (changes: Partial<Draft>) => setQ({ ...q, ...changes });
  const answers = q.possibleAnswers.filter((a) => a.trim());
  const valid =
    !!q.title.trim() &&
    (q.type === "TRUE_FALSE" ||
      (q.type === "MULTIPLE_CHOICE" &&
        q.choices.length > 0 &&
        q.choices.every((c) => c.text.trim())) ||
      (q.type === "FILL_IN_BLANK" && answers.length > 0));
  const save = () =>
    onSave(
      q.type === "FILL_IN_BLANK" ? { ...q, possibleAnswers: answers } : q,
    );

  return (
    <div className="wd-question-editor rounded border">
      <div className="flex items-center gap-2 border-b p-3">
        <input
          className={`${field} w-48`}
          value={q.title}
          placeholder="Title"
          onChange={(e) => set({ title: e.target.value })}
        />
        <select
          className={field}
          value={q.type}
          onChange={(e) => set({ type: e.target.value as QuestionType })}
        >
          {Object.entries(TYPE_LABELS).map(([value, text]) => (
            <option key={value} value={value}>{text}</option>
          ))}
        </select>
        <label className="ml-auto flex items-center gap-1 text-sm font-semibold">
          pts:
          <input
            type="number"
            min={0}
            className={`${field} w-20`}
            value={q.points}
            onChange={(e) => set({ points: Math.max(0, Number(e.target.value) || 0) })}
          />
        </label>
      </div>
      <div className="flex flex-col gap-2 p-3">
        <p className="text-sm">{HINTS[q.type]}</p>
        <span className="font-semibold">Question:</span>
        <RichText value={q.question} onChange={(question) => set({ question })} />
        <span className="font-semibold">Answers:</span>
        {q.type === "MULTIPLE_CHOICE" && (
          <>
            {q.choices.map((c, i) => (
              <div key={c._id} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${q._id}`}
                  checked={c.correct}
                  title="Correct answer"
                  onChange={() =>
                    set({ choices: q.choices.map((x) => ({ ...x, correct: x._id === c._id })) })
                  }
                />
                <span className={`w-32 text-sm ${c.correct ? "font-semibold text-green-700" : ""}`}>
                  {c.correct ? "Correct Answer" : "Possible Answer"}
                </span>
                <textarea
                  className={`wd-answer ${field} flex-1`}
                  rows={2}
                  value={c.text}
                  onChange={(e) =>
                    set({ choices: q.choices.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })
                  }
                />
                <FaTrash
                  className="cursor-pointer text-red-600"
                  title="Remove answer"
                  onClick={() => {
                    const rest = q.choices.filter((x) => x._id !== c._id);
                    // the radio always has one selection
                    if (c.correct && rest.length) rest[0] = { ...rest[0], correct: true };
                    set({ choices: rest });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              className="self-end text-sm text-red-700"
              onClick={() => set({ choices: [...q.choices, newChoice(q.choices.length === 0)] })}
            >
              + Add Another Answer
            </button>
          </>
        )}
        {q.type === "TRUE_FALSE" &&
          [true, false].map((value) => (
            <label key={String(value)} className="flex items-center gap-2">
              <input
                type="radio"
                name={`tf-${q._id}`}
                checked={q.correctAnswer === value}
                onChange={() => set({ correctAnswer: value })}
              />
              <span className={q.correctAnswer === value ? "font-semibold text-green-700" : ""}>
                {value ? "True" : "False"}
              </span>
            </label>
          ))}
        {q.type === "FILL_IN_BLANK" && (
          <>
            {q.possibleAnswers.map((a, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-32 text-sm">Possible Answer</span>
                <input
                  className={`wd-answer ${field} flex-1`}
                  value={a}
                  onChange={(e) =>
                    set({ possibleAnswers: q.possibleAnswers.map((x, j) => (j === i ? e.target.value : x)) })
                  }
                />
                <FaTrash
                  className="cursor-pointer text-red-600"
                  title="Remove answer"
                  onClick={() => set({ possibleAnswers: q.possibleAnswers.filter((_, j) => j !== i) })}
                />
              </div>
            ))}
            <button
              type="button"
              className="self-end text-sm text-red-700"
              onClick={() => set({ possibleAnswers: [...q.possibleAnswers, ""] })}
            >
              + Add Another Answer
            </button>
          </>
        )}
        <div className="flex gap-2">
          <button type="button" className="wd-question-cancel rounded border px-3 py-1 text-sm" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="wd-question-save rounded bg-red-700 px-3 py-1 text-sm text-white disabled:opacity-50"
            disabled={!valid}
            onClick={save}
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
