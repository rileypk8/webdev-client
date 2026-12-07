import Link from "next/link";
import axios from "axios";

// message for a failed quiz request, from the status the server returned
export const quizErrorMessage = (e: unknown) => {
  const status = axios.isAxiosError(e) ? e.response?.status : undefined;
  if (status === 404) return "This quiz doesn't exist. It may have been deleted.";
  if (status === 401) return "Sign in to see this quiz.";
  return "Unable to load the quiz.";
};

export default function QuizError({
  courseId,
  message,
}: {
  courseId: string;
  message: string;
}) {
  return (
    <div id="wd-quiz-error" className="max-w-md rounded bg-red-100 px-3 py-2 text-sm text-red-800">
      <p>{message}</p>
      <Link
        href={message.startsWith("Sign in") ? "/account/signin" : `/courses/${courseId}/quizzes`}
        className="mt-1 block font-semibold underline"
      >
        {message.startsWith("Sign in") ? "Sign in" : "Back to quizzes"}
      </Link>
    </div>
  );
}
