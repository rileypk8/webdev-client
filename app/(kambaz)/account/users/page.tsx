"use client";

import { useEffect, useState } from "react";
import PeopleTable from "../../courses/[cid]/people/table/PeopleTable";
import type { User } from "../AccountContext";
import * as client from "../client";

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const fetchUsers = async () => {
    setUsers(await client.findAllUsers());
  };
  // picking a role clears the name, picking the name clears the role
  const filterUsersByRole = async (role: string) => {
    setRole(role);
    setName("");
    if (role) {
      setUsers(await client.findUsersByRole(role));
    } else {
      await fetchUsers();
    }
  };
  const filterUsersByName = async (name: string) => {
    setName(name);
    setRole("");
    if (name) {
      setUsers(await client.findUsersByPartialName(name));
    } else {
      await fetchUsers();
    }
  };
  const createUser = async () => {
    await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      email: `email${users.length + 1}@neu.edu`,
      section: "S101",
      role: "STUDENT",
    });
    // refetch so the list respects the current filter
    if (role) await filterUsersByRole(role);
    else if (name) await filterUsersByName(name);
    else await fetchUsers();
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
      <button
        type="button"
        onClick={createUser}
        className="wd-add-people float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
      >
        + Users
      </button>
      <input
        className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
        placeholder="Search people"
        value={name}
        onChange={(e) => filterUsersByName(e.target.value)}
      />
      <select
        value={role}
        onChange={(e) => filterUsersByRole(e.target.value)}
        className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1"
      >
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
