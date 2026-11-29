"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaPencilAlt, FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import {
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";
import * as client from "../../../../account/client";

const ROLES = ["STUDENT", "TA", "FACULTY", "ADMIN"];

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  // User not any, to avoid an ESLint warning
  const [user, setUser] = useState<Partial<User>>({});
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [editing, setEditing] = useState(false);
  const { currentUser, setCurrentUser } = useAccountContext();
  useEffect(() => {
    if (!uid) return;
    client
      .findUserById(uid)
      .then(setUser)
      .catch((e) => console.error("Unable to load user", e));
  }, [uid]);
  const startEditing = () => {
    setName(`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
    setEmail(user.email ?? "");
    // roles outside the dropdown (USER) start unselected
    setRole(ROLES.includes(user.role ?? "") ? (user.role as string) : "");
    setEditing(true);
  };
  const saveUser = async () => {
    // first word is firstName, the rest is lastName
    const [firstName = "", ...rest] = name.trim().split(/\s+/);
    const updatedUser = {
      ...user,
      firstName,
      lastName: rest.join(" "),
      email,
      // unchanged USER keeps its role
      ...(role && { role }),
    };
    try {
      const saved = await client.updateUser(updatedUser as User);
      // editing yourself also updates the nav
      if (currentUser?._id === uid) setCurrentUser(saved);
      setUser(saved);
      setEditing(false);
      onClose();
    } catch (e) {
      console.error("Unable to update the user", e);
      setError("Unable to update the user.");
    }
  };
  const deleteUser = async (uid: string) => {
    try {
      await client.deleteUser(uid);
      // deleting yourself also signs you out
      if (currentUser?._id === uid) setCurrentUser(null);
      onClose();
    } catch (e) {
      console.error("Unable to delete the user", e);
      setError("Unable to delete the user.");
    }
  };
  if (!uid) return null;
  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm bg-white p-4 shadow">
      <button
        type="button"
        onClick={onClose}
        className="wd-close-details absolute end-2 top-2"
        aria-label="Close"
      >
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 inline text-4xl text-neutral-500" />
      </div>
      <hr className="my-2" />
      <div className="flex items-center gap-2">
        {!editing && (
          <>
            <div
              className="wd-name flex-1 cursor-pointer text-lg text-red-700"
              onClick={startEditing}
            >
              {user.firstName} {user.lastName}
            </div>
            <button
              type="button"
              onClick={startEditing}
              className="wd-edit"
              aria-label="Edit"
            >
              <FaPencilAlt />
            </button>
          </>
        )}
        {editing && (
          <>
            <input
              className="wd-edit-name flex-1 rounded border border-neutral-300 px-2 py-1"
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveUser();
              }}
            />
            <button
              type="button"
              onClick={saveUser}
              className="wd-save text-green-600"
              aria-label="Save"
            >
              <FaCheck />
            </button>
          </>
        )}
      </div>
      <b>Email:</b>{" "}
      {editing ? (
        <input
          type="email"
          className="wd-edit-email my-1 w-full rounded border border-neutral-300 px-2 py-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveUser();
          }}
        />
      ) : (
        <span className="wd-email">{user.email}</span>
      )}
      <br />
      <b>Roles:</b>{" "}
      {editing ? (
        <select
          className="wd-edit-role my-1 rounded border border-neutral-300 px-2 py-1"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="" disabled>
            Choose a role
          </option>
          <option value="STUDENT">Student</option>
          <option value="TA">Assistant</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrator</option>
        </select>
      ) : (
        <span className="wd-roles">{user.role}</span>
      )}
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b>{" "}
      <span className="wd-total-activity">{user.totalActivity}</span>
      {error && (
        <p className="wd-details-error mt-3 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <hr className="my-3" />
      <button
        type="button"
        onClick={() => deleteUser(uid)}
        className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
      >
        Delete
      </button>
      <button
        type="button"
        onClick={onClose}
        className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
      >
        Cancel
      </button>
    </div>
  );
}
