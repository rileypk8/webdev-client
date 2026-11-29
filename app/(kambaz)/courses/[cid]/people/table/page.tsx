"use client";

import { use, useCallback, useEffect, useState } from "react";
import PeopleTable from "./PeopleTable";
import type { User } from "../../../../account/AccountContext";
import * as accountClient from "../../../../account/client";

export default function PeopleTablePage({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = use(params);
  const [users, setUsers] = useState<User[]>([]);
  const fetchUsers = useCallback(async () => {
    setUsers(await accountClient.findUsersForCourse(cid));
  }, [cid]);
  useEffect(() => {
    accountClient
      .findUsersForCourse(cid)
      .then(setUsers)
      .catch((e) => console.error("Unable to load people", e));
  }, [cid]);
  return <PeopleTable users={users} fetchUsers={fetchUsers} cid={cid} />;
}
