"use client";

import { useEffect, useState } from "react";
import PeopleTable from "../../courses/[cid]/people/table/PeopleTable";
import type { User } from "../AccountContext";
import * as client from "../client";

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const fetchUsers = async () => {
    setUsers(await client.findAllUsers());
  };
  useEffect(() => {
    client
      .findAllUsers()
      .then(setUsers)
      .catch((e) => console.error("Unable to load users", e));
  }, []);
  return (
    <div id="wd-users-screen">
      <h3 className="mb-3 text-lg font-bold">Users</h3>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
