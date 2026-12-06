"use client";

import { useParams, usePathname } from "next/navigation";
import { useAssignmentsStore } from "../../store/assignmentsStore";

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const { aid } = useParams<{ aid?: string }>();
  const assignment = useAssignmentsStore((state) =>
    aid ? state.findAssignment(aid) : undefined,
  );
  const section = pathname.split("/").pop() ?? "";
  const label = assignment
    ? assignment.title
    : section === "table"
      ? "People"
      : section.charAt(0).toUpperCase() + section.slice(1);
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
