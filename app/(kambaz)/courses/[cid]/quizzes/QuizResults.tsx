import type { GradedAttempt, Quiz, Solutions } from "../../../store/quizzesStore";
import { answerText, totalPoints } from "./quizUtils";

export default function QuizResults({
  quiz,
  result,
  solutions,
}: {
  quiz: Quiz;
  result: GradedAttempt;
  solutions: Solutions;
}) {
  return (
    <div className="wd-quiz-results flex flex-col gap-3">
      <p className="text-lg font-semibold">
        Score: {result.score} / {totalPoints(quiz)}
      </p>
      {quiz.questions.map((question, i) => {
        const entry = result.answers.find((a) => a.question === question._id);
        const earned = entry?.points ?? (entry?.correct ? question.points : 0);
        const full = earned === question.points;
        const none = earned === 0;
        const correct = full;
        return (
          <div
            key={question._id}
            className={`wd-question-result rounded border-l-4 p-3 ${
              full
                ? "border-green-600 bg-green-50"
                : none
                  ? "border-red-600 bg-red-50"
                  : "border-amber-500 bg-amber-50"
            }`}
          >
            <p className="font-semibold">
              {full ? "✓" : none ? "✗" : "~"} Question {i + 1}: {question.title}
              <span className="ml-2 text-sm font-normal text-gray-500">
                {earned} / {question.points} pts
                {entry?.points != null && " (adjusted by a grader)"}
              </span>
            </p>
            <div className="text-sm" dangerouslySetInnerHTML={{ __html: question.question }} />
            <p className="mt-1 text-sm">
              Your answer: <b>{answerText(question, entry?.answer ?? "")}</b>
            </p>
            {solutions && !correct && (
              <p className="text-sm">
                Correct answer: <b>{solutions[question._id]}</b>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
