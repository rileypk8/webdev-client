"use client";

import { useEffect, useState } from "react";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import QuestionEditor, { TYPE_LABELS, newQuestion } from "./QuestionEditor";
import type { Question } from "../../../store/quizzesStore";

export default function QuestionsEditor({
  questions,
  onChange,
  onEditingChange,
}: {
  questions: Question[];
  onChange: (questions: Question[]) => void;
  // whether a question has edits not yet applied with Update Question
  onEditingChange: (editing: boolean) => void;
}) {
  // the question being edited, and whether it is not in the list yet
  const [editing, setEditing] = useState<{ question: Question; isNew: boolean } | null>(null);

  useEffect(() => {
    onEditingChange(editing !== null);
  }, [editing, onEditingChange]);

  const onSave = (saved: Question) => {
    const exists = questions.some((q) => q._id === saved._id);
    onChange(exists ? questions.map((q) => (q._id === saved._id ? saved : q)) : [...questions, saved]);
    setEditing(null);
  };

  return (
    <div id="wd-quiz-questions" className="flex flex-col gap-3">
      {questions.length === 0 && !editing && (
        <p className="text-center text-gray-500">No questions yet.</p>
      )}
      {questions.map((q) =>
        editing?.question._id === q._id ? (
          <QuestionEditor key={q._id} question={editing.question} onSave={onSave} onCancel={() => setEditing(null)} />
        ) : (
          <div key={q._id} className="wd-question flex items-start justify-between rounded border p-3">
            <div>
              <p className="font-semibold">
                {q.title} <span className="text-sm font-normal text-gray-500">({TYPE_LABELS[q.type]}, {q.points} pts)</span>
              </p>
              <div className="text-sm" dangerouslySetInnerHTML={{ __html: q.question }} />
              <ul className="mt-1 text-sm">
                {q.type === "MULTIPLE_CHOICE" &&
                  q.choices.map((c) => (
                    <li key={c._id} className={c.correct ? "font-semibold text-green-700" : ""}>
                      {c.correct ? "✓" : "○"} {c.text}
                    </li>
                  ))}
                {q.type === "TRUE_FALSE" && <li className="font-semibold text-green-700">✓ {q.correctAnswer ? "True" : "False"}</li>}
                {q.type === "FILL_IN_BLANK" && <li className="font-semibold text-green-700">✓ {(q.possibleAnswers ?? []).join(" / ")}</li>}
              </ul>
            </div>
            <div className="flex gap-3">
              <button type="button" className="wd-question-edit text-sm" title="Edit question" onClick={() => setEditing({ question: q, isNew: false })}>
                <FaPencilAlt className="text-blue-600" />
              </button>
              <button type="button" title="Delete question" onClick={() => onChange(questions.filter((x) => x._id !== q._id))}>
                <FaTrash className="text-red-600" />
              </button>
            </div>
          </div>
        ),
      )}
      {editing?.isNew && (
        <QuestionEditor question={editing.question} onSave={onSave} onCancel={() => setEditing(null)} />
      )}
      {!editing && (
        <button
          type="button"
          id="wd-new-question"
          className="self-center rounded border bg-gray-50 px-4 py-2 text-sm"
          onClick={() => setEditing({ question: newQuestion(), isNew: true })}
        >
          + New Question
        </button>
      )}
    </div>
  );
}
