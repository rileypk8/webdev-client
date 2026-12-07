"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState<string | null>(null);
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    if (!username || !password || password !== verifyPassword) return;
    try {
      const current = await client.signup({ username, password, role });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e) {
      setError(
        axios.isAxiosError(e)
          ? (e.response?.data?.message ?? e.message)
          : "Unable to sign up",
      );
    }
  };

  return (
    <div id="wd-signup-screen" className="flex flex-col gap-2 max-w-xs">
      <h3 className="text-lg font-bold">Sign up</h3>
      {error && (
        <p id="wd-signup-error" className="rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <input
        id="wd-username"
        placeholder="username"
        className="wd-username border rounded px-2 py-1"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className="wd-password border rounded px-2 py-1"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <input
        id="wd-password-verify"
        placeholder="verify password"
        type="password"
        className="wd-password-verify border rounded px-2 py-1"
        value={verifyPassword}
        onChange={(e) => setVerifyPassword(e.target.value)}
      />
      <select
        id="wd-role"
        className="wd-role border rounded px-2 py-1"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="bg-red-700 text-white rounded px-3 py-2 text-center text-sm"
      >
        Sign up
      </button>
      <Link
        href="/account/signin"
        id="wd-signin-link"
        className="text-blue-700 text-sm text-center hover:underline"
      >
        Sign in
      </Link>
    </div>
  );
}
