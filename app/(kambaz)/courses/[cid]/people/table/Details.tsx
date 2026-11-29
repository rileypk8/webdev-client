"use client";

import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import {
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";
import * as client from "../../../../account/client";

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
  const { currentUser, setCurrentUser } = useAccountContext();
  useEffect(() => {
    if (!uid) return;
    client
      .findUserById(uid)
      .then(setUser)
      .catch((e) => console.error("Unable to load user", e));
  }, [uid]);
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
      <div className="wd-name text-lg text-red-700">
        {user.firstName} {user.lastName}
      </div>
      <b>Roles:</b> <span className="wd-roles">{user.role}</span>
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
