"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { IoEllipsisVertical } from "react-icons/io5";
import QuizItem from "./QuizItem";
import DeleteQuizDialog from "./DeleteQuizDialog";
import { isFaculty, useAccountContext } from "../../../account/AccountContext";
import { useQuizzesStore, type Attempt, type Quiz } from "../../../store/quizzesStore";
import * as client from "./client";
import { serverMessage } from "./QuizError";

type SortKey = "title" | "dueDate" | "availableDate";

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const [toDelete, setToDelete] = useState<Quiz | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("title");
  const [sortMenu, setSortMenu] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // the signed-in student's last attempt per quiz
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    if (!currentUser || faculty) return;
    client.findMyLatestAttempts(courseId).then(setAttempts).catch((e) => console.error("Unable to load scores", e));
  }, [courseId, currentUser, faculty]);

  useEffect(() => {
    const load = async () => {
      setQuizzes([]);
      try {
        setQuizzes(await client.findQuizzesForCourse(courseId));
        setError(null);
      } catch (e) {
        console.error("Unable to load quizzes", e);
        setError(serverMessage(e, "Unable to load quizzes."));
      }
    };
    load();
  }, [courseId, setQuizzes]);

  const onAddQuiz = async () => {
    try {
      const quiz = await client.createQuizForCourse(courseId);
      addQuiz(quiz);
      router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
    } catch (e) {
      console.error("Unable to add quiz", e);
      setError("Unable to add the quiz.");
    }
  };

  const onTogglePublish = async (quiz: Quiz) => {
    try {
      updateQuiz(await client.updateQuiz({ ...quiz, published: !quiz.published }));
      setError(null);
    } catch (e) {
      console.error("Unable to publish quiz", e);
      setError(serverMessage(e, "Unable to change the quiz."));
    }
  };

  const onDeleteQuiz = async (quizId: string) => {
    try {
      await client.deleteQuiz(quizId);
      deleteQuiz(quizId);
      setError(null);
    } catch (e) {
      console.error("Unable to delete quiz", e);
      setError("Unable to delete the quiz.");
    }
  };

  const sorted = [...quizzes].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    // quizzes without the date go last
    const at = a[sortBy] ? new Date(a[sortBy]!).getTime() : Infinity;
    const bt = b[sortBy] ? new Date(b[sortBy]!).getTime() : Infinity;
    return at - bt;
  });
  const visible = faculty ? sorted : sorted.filter((q) => q.published);

  return (
    <div id="wd-quizzes">
      {faculty && (
        <div className="mb-3 flex justify-end gap-2">
          <button
            type="button"
            id="wd-add-quiz"
            className="rounded bg-red-700 px-3 py-1 text-sm text-white"
            onClick={onAddQuiz}
          >
            + Quiz
          </button>
          <div className="relative">
            <button
              type="button"
              className="rounded border px-2 py-1"
              onClick={() => setSortMenu(!sortMenu)}
              title="Sort quizzes"
            >
              <IoEllipsisVertical className="text-xl" />
            </button>
            {sortMenu && (
              <ul className="absolute right-0 top-full z-10 w-44 rounded border bg-white py-1 text-sm shadow">
                {(
                  [
                    ["title", "Sort by name"],
                    ["dueDate", "Sort by due date"],
                    ["availableDate", "Sort by available date"],
                  ] as [SortKey, string][]
                ).map(([key, label]) => (
                  <li key={key}>
                    <button
                      type="button"
                      className={`block w-full px-3 py-1 text-left hover:bg-gray-100 ${
                        sortBy === key ? "font-bold" : ""
                      }`}
                      onClick={() => {
                        setSortBy(key);
                        setSortMenu(false);
                      }}
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      {error && (
        <p id="wd-quizzes-error" className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {visible.length === 0 && !error ? (
        <p id="wd-quizzes-empty" className="text-gray-500">
          {faculty
            ? "No quizzes yet. Click the + Quiz button to add one."
            : "No quizzes available."}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none border-t p-0">
          {visible.map((quiz) => (
            <QuizItem
              key={quiz._id}
              quiz={quiz}
              faculty={faculty}
              attempt={attempts.find((a) => a.quiz === quiz._id)}
              onTogglePublish={() => onTogglePublish(quiz)}
              onDelete={() => setToDelete(quiz)}
            />
          ))}
        </ul>
      )}
      {toDelete && (
        <DeleteQuizDialog
          title={toDelete.title}
          onYes={async () => {
            await onDeleteQuiz(toDelete._id);
            setToDelete(null);
          }}
          onNo={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
