"use client";

import { useParams, usePathname } from "next/navigation";
import { useAssignmentsStore } from "../../store/assignmentsStore";
import { useQuizzesStore } from "../../store/quizzesStore";

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const { aid, qid } = useParams<{ aid?: string; qid?: string }>();
  const assignment = useAssignmentsStore((state) =>
    aid ? state.findAssignment(aid) : undefined,
  );
  const quiz = useQuizzesStore((state) =>
    qid ? state.findQuiz(qid) : undefined,
  );
  const section = pathname.split("/").pop() ?? "";
  const label = assignment
    ? assignment.title
    : quiz
      ? quiz.title
    : section === "table"
      ? "People"
      : section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
