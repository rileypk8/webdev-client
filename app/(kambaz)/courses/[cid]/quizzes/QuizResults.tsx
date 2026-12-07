import type { GradedAttempt, Quiz } from "../../../store/quizzesStore";
import { answerText, correctText, totalPoints } from "./quizUtils";

export default function QuizResults({
  quiz,
  result,
  showCorrect,
}: {
  quiz: Quiz;
  result: GradedAttempt;
  showCorrect: boolean;
}) {
  return (
    <div className="wd-quiz-results flex flex-col gap-3">
      <p className="text-lg font-semibold">
        Score: {result.score} / {totalPoints(quiz)}
      </p>
      {quiz.questions.map((question, i) => {
        const entry = result.answers.find((a) => a.question === question._id);
        const correct = !!entry?.correct;
        return (
          <div
            key={question._id}
            className={`wd-question-result rounded border-l-4 p-3 ${
              correct ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"
            }`}
          >
            <p className="font-semibold">
              {correct ? "✓" : "✗"} Question {i + 1}: {question.title}
              <span className="ml-2 text-sm font-normal text-gray-500">
                {correct ? question.points : 0} / {question.points} pts
              </span>
            </p>
            <div className="text-sm" dangerouslySetInnerHTML={{ __html: question.question }} />
            <p className="mt-1 text-sm">
              Your answer: <b>{answerText(question, entry?.answer ?? "")}</b>
            </p>
            {showCorrect && !correct && (
              <p className="text-sm">
                Correct answer: <b>{correctText(question)}</b>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
