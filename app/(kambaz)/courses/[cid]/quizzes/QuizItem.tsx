import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IoEllipsisVertical } from "react-icons/io5";
import type { Attempt, Quiz } from "../../../store/quizzesStore";
import { NEEDS_QUESTION, availability, canPublish, formatDate, totalPoints } from "./quizUtils";

export default function QuizItem({
  quiz,
  faculty,
  attempt,
  onTogglePublish,
  onDelete,
}: {
  quiz: Quiz;
  faculty: boolean;
  attempt?: Attempt;
  onTogglePublish: () => void;
  onDelete: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menu]);
  const base = `/courses/${quiz.course}/quizzes/${quiz._id}`;
  const status = availability(quiz);
  const count = quiz.questions.length;
  const blocked = !quiz.published && !canPublish(quiz);
  return (
    <li className="wd-quiz-list-item flex items-center justify-between border-b border-l-4 border-l-green-600 p-3">
      <div>
        <Link
          href={base}
          className="wd-quiz-link font-semibold text-blue-700 hover:underline"
        >
          {quiz.title}
        </Link>
        <p className="text-sm text-gray-500">
          <b>{status.label}</b>
          {quiz.dueDate && ` | Due ${formatDate(quiz.dueDate)}`}
          {` | ${totalPoints(quiz)} pts | ${count} Question${count === 1 ? "" : "s"}`}
          {attempt && ` | Score ${attempt.score} / ${totalPoints(quiz)}`}
        </p>
      </div>
      {faculty && (
        <div className="relative flex items-center gap-2" ref={ref}>
          <button
            type="button"
            className="wd-quiz-publish text-xl disabled:cursor-not-allowed"
            onClick={onTogglePublish}
            disabled={blocked}
            title={quiz.published ? "Published" : blocked ? NEEDS_QUESTION : "Unpublished"}
          >
            {quiz.published ? "✅" : "🚫"}
          </button>
          <button
            type="button"
            className="wd-quiz-menu"
            onClick={() => setMenu(!menu)}
            title="Quiz menu"
          >
            <IoEllipsisVertical className="text-xl" />
          </button>
          {menu && (
            <ul className="absolute right-0 top-full z-10 w-36 rounded border bg-white py-1 text-sm shadow">
              <li>
                <Link className="block px-3 py-1 hover:bg-gray-100" href={`${base}/edit`}>
                  Edit
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="wd-quiz-delete block w-full px-3 py-1 text-left hover:bg-gray-100"
                  onClick={() => {
                    setMenu(false);
                    onDelete();
                  }}
                >
                  Delete
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="block w-full px-3 py-1 text-left hover:bg-gray-100 disabled:text-gray-400"
                  disabled={blocked}
                  title={blocked ? NEEDS_QUESTION : undefined}
                  onClick={() => {
                    setMenu(false);
                    onTogglePublish();
                  }}
                >
                  {quiz.published ? "Unpublish" : "Publish"}
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </li>
  );
}
