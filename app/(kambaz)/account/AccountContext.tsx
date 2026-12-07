"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type usersJson from "../database/users.json";

export type User = (typeof usersJson)[number];

export const emptyUser: User = {
  _id: "0",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
  loginId: "",
  section: "",
  lastActivity: "",
  totalActivity: "",
};

export const isAdmin = (user: User | null) => user?.role === "ADMIN";

// FACULTY and ADMIN can create, edit, and delete course content
export const isFaculty = (user: User | null) =>
  user?.role === "FACULTY" || user?.role === "ADMIN";

// graders also include TAs, who can't edit course content
export const canGrade = (user: User | null) =>
  isFaculty(user) || user?.role === "TA";

type AccountContextValue = {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  return (
    <AccountContext.Provider
      value={{ currentUser, setCurrentUser }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccountContext() {
  const value = useContext(AccountContext);
  if (!value) {
    throw new Error("useAccountContext must be used inside AccountProvider");
  }
  return value;
}
