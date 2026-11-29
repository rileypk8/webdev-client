"use client";

import { useEffect, useState } from "react";
import type { User } from "../../(kambaz)/account/AccountContext";
import * as client from "../../(kambaz)/account/client";

const ROLES = [
  { value: "", label: "All Roles" },
  { value: "STUDENT", label: "Students" },
  { value: "TA", label: "Assistants" },
  { value: "FACULTY", label: "Faculty" },
  { value: "ADMIN", label: "Administrators" },
];

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [message, setMessage] = useState("");
  const run = async (action: () => Promise<void>) => {
    try {
      await action();
      setMessage("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed");
    }
  };
  // re-run whichever filter is active
  const refetch = async () => {
    if (role) setUsers(await client.findUsersByRole(role));
    else if (name) setUsers(await client.findUsersByPartialName(name));
    else setUsers(await client.findAllUsers());
  };
  const filterByRole = (role: string) =>
    run(async () => {
      setRole(role);
      setName("");
      setUsers(
        role ? await client.findUsersByRole(role) : await client.findAllUsers(),
      );
    });
  const filterByName = (name: string) =>
    run(async () => {
      setName(name);
      setRole("");
      setUsers(
        name
          ? await client.findUsersByPartialName(name)
          : await client.findAllUsers(),
      );
    });
  const createUser = () =>
    run(async () => {
      await client.createUser({
        firstName: "New",
        lastName: `User ${users.length + 1}`,
        username: `newuser${Date.now()}`,
        password: "password123",
        email: `email${users.length + 1}@neu.edu`,
        section: "S101",
        role: "STUDENT",
      });
      await refetch();
    });
  const saveName = (user: User) =>
    run(async () => {
      const [firstName = "", ...rest] = editName.trim().split(/\s+/);
      const updated = { ...user, firstName, lastName: rest.join(" ") };
      await client.updateUser(updated);
      setEditingId(null);
      await refetch();
    });
  const deleteUser = (userId: string) =>
    run(async () => {
      await client.deleteUser(userId);
      await refetch();
    });
  useEffect(() => {
    client
      .findAllUsers()
      .then(setUsers)
      .catch((e) => console.error("Unable to load users", e));
  }, []);
  return (
    <div id="wd-lab6-users">
      <h3 className="text-lg font-bold">Users</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-lab6-create-user"
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white"
          onClick={createUser}
        >
          + Users
        </button>
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            className={`wd-lab6-role-filter rounded px-3 py-1.5 text-sm ${
              role === r.value && !name
                ? "bg-blue-600 text-white"
                : "bg-neutral-200"
            }`}
            onClick={() => filterByRole(r.value)}
          >
            {r.label}
          </button>
        ))}
      </div>
      <input
        id="wd-lab6-filter-by-name"
        className="mb-2 rounded border border-neutral-300 px-2 py-1"
        placeholder="Search people"
        value={name}
        onChange={(e) => filterByName(e.target.value)}
      />
      {message && (
        <p id="wd-lab6-users-message" className="text-sm text-red-700">
          {message}
        </p>
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="wd-lab6-user odd:bg-neutral-50">
              <td className="p-2">
                {editingId === user._id ? (
                  <input
                    className="wd-lab6-edit-name rounded border border-neutral-300 px-2 py-1"
                    value={editName}
                    autoFocus
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveName(user);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className="wd-lab6-user-name hover:underline"
                    onClick={() => {
                      setEditingId(user._id);
                      setEditName(`${user.firstName} ${user.lastName}`);
                    }}
                  >
                    {user.firstName} {user.lastName}
                  </button>
                )}
              </td>
              <td className="wd-lab6-user-role p-2">{user.role}</td>
              <td className="p-2">{user.email}</td>
              <td className="p-2">
                <button
                  type="button"
                  className="wd-lab6-delete-user rounded bg-red-600 px-2 py-1 text-xs text-white"
                  onClick={() => deleteUser(user._id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
