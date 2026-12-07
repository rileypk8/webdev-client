import type { Question, Quiz } from "../../../store/quizzesStore";

export const totalPoints = (quiz: Quiz) =>
  quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export const formatDate = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(":00", "")
    .replace(" ", "")
    .toLowerCase();
  return `${date} at ${time}`;
};

// value for a datetime-local input, in local time
export const toInputValue = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fromInputValue = (value: string) =>
  value ? new Date(value).toISOString() : null;

export const availability = (quiz: Quiz, now = new Date()) => {
  const from = quiz.availableDate ? new Date(quiz.availableDate) : null;
  const until = quiz.untilDate ? new Date(quiz.untilDate) : null;
  if (until && now > until) return { open: false, label: "Closed" };
  if (from && now < from) {
    return {
      open: false,
      label: `Not available until ${formatDate(quiz.availableDate)}`,
    };
  }
  return { open: true, label: "Available" };
};

export const QUIZ_TYPES = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
} as const;

export const ASSIGNMENT_GROUPS = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
} as const;

export const SHOW_ANSWERS = {
  IMMEDIATELY: "Immediately",
  AFTER_LAST_ATTEMPT: "After last attempt",
  AFTER_DUE_DATE: "After due date",
  NEVER: "Never",
} as const;

export const attemptsAllowed = (quiz: Quiz) =>
  quiz.multipleAttempts ? quiz.howManyAttempts : 1;

// whether a student may see the correct answers after an attempt
export const canShowCorrect = (quiz: Quiz, attemptsUsed: number, now = new Date()) => {
  switch (quiz.showCorrectAnswers) {
    case "IMMEDIATELY":
      return true;
    case "AFTER_LAST_ATTEMPT":
      return attemptsUsed >= attemptsAllowed(quiz);
    case "AFTER_DUE_DATE":
      return !!quiz.dueDate && now > new Date(quiz.dueDate);
    default:
      return false;
  }
};

export const answerText = (question: Question, answer: string) => {
  if (!answer) return "(no answer)";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === answer)?.text ?? answer;
  }
  if (question.type === "TRUE_FALSE") return answer === "true" ? "True" : "False";
  return answer;
};

export const correctText = (question: Question) => {
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.filter((c) => c.correct).map((c) => c.text).join(" / ");
  }
  if (question.type === "TRUE_FALSE") return question.correctAnswer ? "True" : "False";
  return question.possibleAnswers.join(" / ");
};
